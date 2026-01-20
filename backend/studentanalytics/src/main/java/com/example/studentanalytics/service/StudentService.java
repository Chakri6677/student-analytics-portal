package com.example.studentanalytics.service;

import com.example.studentanalytics.model.AcademicRecord;
import com.example.studentanalytics.model.Student;
import com.example.studentanalytics.model.User;
import com.example.studentanalytics.repository.RecordRepository;
import com.example.studentanalytics.repository.StudentRepository;
import com.example.studentanalytics.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {
    
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final RecordRepository recordRepository;
    private final TeacherService teacherService;
    private final StatsService statsService;
    private final GpaService gpaService;
    
    public Map<String, Object> getStudentDashboard(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        // Get records for student
        List<AcademicRecord> records = recordRepository.findByStudentId(student.getId());
        
        // Calculate GPA history
        List<Map<String, Object>> gpaHistory = calculateGpaHistory(records);
        
        // Find best subject
        String bestSubject = findBestSubject(records);
        
        // Find subjects needing improvement
        List<String> needImprovement = findSubjectsNeedingImprovement(records);
        
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("studentId", student.getStudentId());
        dashboard.put("studentName", student.getName());
        dashboard.put("department", student.getDepartment());
        dashboard.put("batch", student.getBatch());
        dashboard.put("semester", student.getSemester());
        dashboard.put("currentGpa", student.getCurrentGpa());
        dashboard.put("rank", student.getRank());
        dashboard.put("totalSubjects", records.size());
        dashboard.put("isEligible", student.getIsEligible());
        dashboard.put("avgMarks", student.getAvgMarks());
        dashboard.put("avgAttendance", student.getAvgAttendance());
        dashboard.put("gpaHistory", gpaHistory);
        dashboard.put("bestSubject", bestSubject);
        dashboard.put("subjectsNeedingImprovement", needImprovement);
        dashboard.put("lastUpdated", student.getUpdatedAt());
        
        // Calculate subjects passed
        long subjectsPassed = records.stream()
                .filter(AcademicRecord::getIsEligible)
                .count();
        dashboard.put("subjectsPassed", subjectsPassed);
        dashboard.put("subjectsFailed", records.size() - subjectsPassed);
        
        // Calculate overall performance
        String performanceRemark = getPerformanceRemark(student.getCurrentGpa());
        dashboard.put("performanceRemark", performanceRemark);
        
        return dashboard;
    }
    
    public List<AcademicRecord> getStudentRecords(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        return recordRepository.findByStudentId(student.getId()).stream()
                .sorted((r1, r2) -> {
                    // Sort by semester descending, then by subject name
                    if (r1.getSemester() == null && r2.getSemester() == null) return 0;
                    if (r1.getSemester() == null) return 1;
                    if (r2.getSemester() == null) return -1;
                    
                    int semesterCompare = r2.getSemester().compareTo(r1.getSemester());
                    if (semesterCompare != 0) return semesterCompare;
                    
                    return r1.getSubjectName().compareTo(r2.getSubjectName());
                })
                .collect(Collectors.toList());
    }
    
    public Map<String, Object> getStudentSummary(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        List<AcademicRecord> records = recordRepository.findByStudentId(student.getId());
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("studentId", student.getStudentId());
        summary.put("studentName", student.getName());
        summary.put("department", student.getDepartment());
        summary.put("batch", student.getBatch());
        summary.put("currentSemester", student.getSemester());
        summary.put("currentGpa", student.getCurrentGpa());
        summary.put("overallGpa", gpaService.calculateCumulativeGPA(records));
        summary.put("avgAttendance", student.getAvgAttendance());
        summary.put("avgMarks", student.getAvgMarks());
        summary.put("rank", student.getRank());
        summary.put("isEligible", student.getIsEligible());
        summary.put("totalSubjects", records.size());
        
        // Calculate passed/failed subjects
        long passed = records.stream().filter(AcademicRecord::getIsEligible).count();
        summary.put("passedSubjects", passed);
        summary.put("failedSubjects", records.size() - passed);
        
        // Calculate attendance status
        summary.put("attendanceStatus", 
            student.getAvgAttendance() >= 75 ? "Good" : "Needs Improvement");
        
        // Calculate performance level
        summary.put("performanceLevel", getPerformanceLevel(student.getCurrentGpa()));
        
        return summary;
    }
    
    public List<Map<String, Object>> getSubjectAnalytics(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        List<AcademicRecord> records = recordRepository.findByStudentId(student.getId());
        
        return records.stream()
                .map(record -> {
                    Map<String, Object> analytics = new HashMap<>();
                    analytics.put("subjectName", record.getSubjectName());
                    analytics.put("semester", record.getSemester());
                    analytics.put("marks", record.getMarks());
                    analytics.put("attendance", record.getAttendance());
                    analytics.put("grade", record.getGrade());
                    analytics.put("gpaPoints", record.getGpaPoints());
                    analytics.put("isEligible", record.getIsEligible());
                    analytics.put("status", record.getIsEligible() ? "Pass" : "Fail");
                    
                    // Calculate subject performance
                    if (record.getMarks() >= 85) {
                        analytics.put("performance", "Excellent");
                    } else if (record.getMarks() >= 70) {
                        analytics.put("performance", "Good");
                    } else if (record.getMarks() >= 50) {
                        analytics.put("performance", "Average");
                    } else {
                        analytics.put("performance", "Poor");
                    }
                    
                    return analytics;
                })
                .sorted((a, b) -> {
                    // Sort by semester then subject name
                    Integer sem1 = (Integer) a.get("semester");
                    Integer sem2 = (Integer) b.get("semester");
                    String sub1 = (String) a.get("subjectName");
                    String sub2 = (String) b.get("subjectName");
                    
                    if (sem1 == null && sem2 == null) return sub1.compareTo(sub2);
                    if (sem1 == null) return 1;
                    if (sem2 == null) return -1;
                    
                    int semCompare = sem2.compareTo(sem1);
                    return semCompare != 0 ? semCompare : sub1.compareTo(sub2);
                })
                .collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getRanking() {
        List<Map<String, Object>> allRanking = teacherService.getStudentRanking();
        
        // Return top 20 students for student view
        return allRanking.stream()
                .limit(20)
                .collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getGpaHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        List<AcademicRecord> records = recordRepository.findByStudentId(student.getId());
        
        return calculateGpaHistory(records);
    }
    
    public Map<String, Object> getAttendanceSummary(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        List<AcademicRecord> records = recordRepository.findByStudentId(student.getId());
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("overallAttendance", student.getAvgAttendance());
        summary.put("attendanceStatus", 
            student.getAvgAttendance() >= 75 ? "Satisfactory" : "Unsatisfactory");
        summary.put("isEligible", student.getIsEligible());
        summary.put("totalSubjects", records.size());
        
        // Calculate attendance by semester
        Map<Integer, Double> attendanceBySemester = records.stream()
                .collect(Collectors.groupingBy(
                    AcademicRecord::getSemester,
                    Collectors.averagingInt(AcademicRecord::getAttendance)
                ));
        
        // Convert to list of maps for better frontend handling
        List<Map<String, Object>> semesterAttendance = attendanceBySemester.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> semData = new HashMap<>();
                    semData.put("semester", "Semester " + entry.getKey());
                    semData.put("attendance", Math.round(entry.getValue() * 10.0) / 10.0);
                    semData.put("status", entry.getValue() >= 75 ? "Good" : "Low");
                    return semData;
                })
                .sorted(Comparator.comparing(m -> (String) m.get("semester")))
                .collect(Collectors.toList());
        
        summary.put("semesterAttendance", semesterAttendance);
        
        // Calculate subjects with low attendance
        List<String> lowAttendanceSubjects = records.stream()
                .filter(record -> record.getAttendance() < 75)
                .map(AcademicRecord::getSubjectName)
                .collect(Collectors.toList());
        
        summary.put("lowAttendanceSubjects", lowAttendanceSubjects);
        
        return summary;
    }
    
    public Student getStudentProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        return student;
    }
    
    public Student updateProfile(String username, Map<String, Object> profileData) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        
        // Update allowed fields
        if (profileData.containsKey("department")) {
            student.setDepartment((String) profileData.get("department"));
        }
        if (profileData.containsKey("batch")) {
            student.setBatch((String) profileData.get("batch"));
        }
        if (profileData.containsKey("semester")) {
            student.setSemester((Integer) profileData.get("semester"));
        }
        
        student.setUpdatedAt(new Date());
        
        return studentRepository.save(student);
    }
    
    // Helper method to calculate GPA history
    private List<Map<String, Object>> calculateGpaHistory(List<AcademicRecord> records) {
        Map<Integer, List<AcademicRecord>> recordsBySemester = records.stream()
                .collect(Collectors.groupingBy(AcademicRecord::getSemester));
        
        List<Map<String, Object>> gpaHistory = new ArrayList<>();
        
        for (Map.Entry<Integer, List<AcademicRecord>> entry : recordsBySemester.entrySet()) {
            Integer semester = entry.getKey();
            List<AcademicRecord> recordsList = entry.getValue();
            
            double semesterGpa = recordsList.stream()
                    .mapToDouble(AcademicRecord::getGpaPoints)
                    .average()
                    .orElse(0.0);
            
            // Calculate average marks for the semester
            double avgMarks = recordsList.stream()
                    .mapToInt(AcademicRecord::getMarks)
                    .average()
                    .orElse(0.0);
            
            // Calculate average attendance for the semester
            double avgAttendance = recordsList.stream()
                    .mapToInt(AcademicRecord::getAttendance)
                    .average()
                    .orElse(0.0);
            
            Map<String, Object> semesterData = new HashMap<>();
            semesterData.put("semester", "Semester " + semester);
            semesterData.put("gpa", Math.round(semesterGpa * 100.0) / 100.0);
            semesterData.put("averageMarks", Math.round(avgMarks * 10.0) / 10.0);
            semesterData.put("averageAttendance", Math.round(avgAttendance * 10.0) / 10.0);
            semesterData.put("subjectCount", recordsList.size());
            semesterData.put("passedSubjects", 
                recordsList.stream().filter(AcademicRecord::getIsEligible).count());
            
            gpaHistory.add(semesterData);
        }
        
        // Sort by semester number
        gpaHistory.sort(Comparator.comparing(m -> {
            String semesterStr = (String) m.get("semester");
            return Integer.parseInt(semesterStr.replace("Semester ", ""));
        }));
        
        return gpaHistory;
    }
    
    // Helper method to find best subject
    private String findBestSubject(List<AcademicRecord> records) {
        if (records.isEmpty()) {
            return "N/A";
        }
        
        return records.stream()
                .max(Comparator.comparingInt(AcademicRecord::getMarks))
                .map(AcademicRecord::getSubjectName)
                .orElse("N/A");
    }
    
    // Helper method to find subjects needing improvement
    private List<String> findSubjectsNeedingImprovement(List<AcademicRecord> records) {
        return records.stream()
                .filter(record -> record.getMarks() < 50 || record.getAttendance() < 75)
                .map(AcademicRecord::getSubjectName)
                .distinct()
                .collect(Collectors.toList());
    }
    
    // Helper method to get performance remark
    private String getPerformanceRemark(Double gpa) {
        if (gpa == null) return "Not Available";
        if (gpa >= 9.0) return "Outstanding! Keep up the great work.";
        if (gpa >= 8.0) return "Excellent performance!";
        if (gpa >= 7.0) return "Very good performance.";
        if (gpa >= 6.0) return "Good performance.";
        if (gpa >= 5.0) return "Satisfactory. Room for improvement.";
        return "Needs significant improvement.";
    }
    
    // Helper method to get performance level
    private String getPerformanceLevel(Double gpa) {
        if (gpa == null) return "Unknown";
        if (gpa >= 9.0) return "Outstanding";
        if (gpa >= 8.0) return "Excellent";
        if (gpa >= 7.0) return "Very Good";
        if (gpa >= 6.0) return "Good";
        if (gpa >= 5.0) return "Average";
        if (gpa >= 4.0) return "Below Average";
        return "Poor";
    }
}