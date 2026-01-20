package com.example.studentanalytics.service;

import com.example.studentanalytics.model.AcademicRecord;
import com.example.studentanalytics.model.Student;
import com.example.studentanalytics.repository.RecordRepository;
import com.example.studentanalytics.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecordService {
    
    private final RecordRepository recordRepository;
    private final StudentRepository studentRepository;
    private final StatsService statsService;
    
    // Get all records with pagination
    public Page<AcademicRecord> getAllRecords(Pageable pageable) {
        return recordRepository.findAll(pageable);
    }
    
    // Get record by ID
    public AcademicRecord getRecordById(String id) {
        return recordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found with id: " + id));
    }
    
    // Create new record
    public AcademicRecord createRecord(AcademicRecord record) {
        // Find student by studentId
        Student student = studentRepository.findByStudentId(record.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found with ID: " + record.getStudentId()));
        
        record.setStudent(student);
        record.calculateAll();
        
        AcademicRecord savedRecord = recordRepository.save(record);
        
        // Update student statistics
        statsService.updateStudentStats(student.getId());
        
        return savedRecord;
    }
    
    // Update record
    public AcademicRecord updateRecord(String id, AcademicRecord record) {
        AcademicRecord existingRecord = recordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found with id: " + id));
        
        // Update fields
        existingRecord.setMarks(record.getMarks());
        existingRecord.setAttendance(record.getAttendance());
        existingRecord.setSubjectName(record.getSubjectName());
        existingRecord.setSemester(record.getSemester());
        
        // Recalculate
        existingRecord.calculateAll();
        
        AcademicRecord updatedRecord = recordRepository.save(existingRecord);
        
        // Update student statistics
        statsService.updateStudentStats(existingRecord.getStudent().getId());
        
        return updatedRecord;
    }
    
    // Delete record
    public void deleteRecord(String id) {
        AcademicRecord record = recordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found with id: " + id));
        
        String studentId = record.getStudent().getId();
        recordRepository.deleteById(id);
        
        // Update student statistics
        statsService.updateStudentStats(studentId);
    }
    
    // Get records by student ID
    public List<AcademicRecord> getRecordsByStudentId(String studentId) {
        return recordRepository.findByStudentId(studentId);
    }
    
    // Get records by subject
    public List<AcademicRecord> getRecordsBySubject(String subjectName) {
        return recordRepository.findBySubjectName(subjectName);
    }
    
    // Get records by semester
    public List<AcademicRecord> getRecordsBySemester(Integer semester) {
        return recordRepository.findBySemester(semester);
    }
    
    // Search records with filters
    public List<AcademicRecord> searchRecords(String studentId, String subjectName, 
                                             Integer semester, Integer minMarks, 
                                             Integer maxMarks, Boolean isEligible) {
        
        List<AcademicRecord> allRecords = recordRepository.findAll();
        
        return allRecords.stream()
                .filter(record -> studentId == null || 
                        record.getStudentId().equals(studentId))
                .filter(record -> subjectName == null || 
                        record.getSubjectName().equalsIgnoreCase(subjectName))
                .filter(record -> semester == null || 
                        record.getSemester().equals(semester))
                .filter(record -> minMarks == null || 
                        record.getMarks() >= minMarks)
                .filter(record -> maxMarks == null || 
                        record.getMarks() <= maxMarks)
                .filter(record -> isEligible == null || 
                        record.getIsEligible().equals(isEligible))
                .collect(Collectors.toList());
    }
    
    // Get statistics
    public Map<String, Object> getStatistics() {
        List<AcademicRecord> allRecords = recordRepository.findAll();
        
        Map<String, Object> stats = new HashMap<>();
        
        // Basic counts
        stats.put("totalRecords", allRecords.size());
        stats.put("eligibleRecords", allRecords.stream()
                .filter(AcademicRecord::getIsEligible)
                .count());
        
        // Average marks and attendance
        double avgMarks = allRecords.stream()
                .mapToInt(AcademicRecord::getMarks)
                .average()
                .orElse(0.0);
        
        double avgAttendance = allRecords.stream()
                .mapToInt(AcademicRecord::getAttendance)
                .average()
                .orElse(0.0);
        
        stats.put("averageMarks", Math.round(avgMarks * 10.0) / 10.0);
        stats.put("averageAttendance", Math.round(avgAttendance * 10.0) / 10.0);
        
        // Grade distribution
        Map<String, Long> gradeDistribution = allRecords.stream()
                .collect(Collectors.groupingBy(AcademicRecord::getGrade, Collectors.counting()));
        stats.put("gradeDistribution", gradeDistribution);
        
        // Subject-wise stats
        Map<String, List<AcademicRecord>> recordsBySubject = allRecords.stream()
                .collect(Collectors.groupingBy(AcademicRecord::getSubjectName));
        
        Map<String, Object> subjectStats = new HashMap<>();
        for (Map.Entry<String, List<AcademicRecord>> entry : recordsBySubject.entrySet()) {
            String subject = entry.getKey();
            List<AcademicRecord> records = entry.getValue();
            
            double subjectAvgMarks = records.stream()
                    .mapToInt(AcademicRecord::getMarks)
                    .average()
                    .orElse(0.0);
            
            Map<String, Object> subjectData = new HashMap<>();
            subjectData.put("totalRecords", records.size());
            subjectData.put("averageMarks", Math.round(subjectAvgMarks * 10.0) / 10.0);
            subjectData.put("passed", records.stream()
                    .filter(AcademicRecord::getIsEligible)
                    .count());
            
            subjectStats.put(subject, subjectData);
        }
        stats.put("subjectStatistics", subjectStats);
        
        return stats;
    }
    
    // Bulk create records
    public List<AcademicRecord> bulkCreateRecords(List<AcademicRecord> records) {
        List<AcademicRecord> createdRecords = new ArrayList<>();
        Set<String> updatedStudents = new HashSet<>();
        
        for (AcademicRecord record : records) {
            try {
                Student student = studentRepository.findByStudentId(record.getStudentId())
                        .orElseThrow(() -> new RuntimeException("Student not found: " + record.getStudentId()));
                
                record.setStudent(student);
                record.calculateAll();
                
                AcademicRecord savedRecord = recordRepository.save(record);
                createdRecords.add(savedRecord);
                updatedStudents.add(student.getId());
                
            } catch (Exception e) {
                System.err.println("Error saving record for student " + 
                        record.getStudentId() + ": " + e.getMessage());
            }
        }
        
        // Update stats for all affected students
        for (String studentId : updatedStudents) {
            statsService.updateStudentStats(studentId);
        }
        
        return createdRecords;
    }
    
    // Check student eligibility
    public Map<String, Object> checkStudentEligibility(String studentId) {
        List<AcademicRecord> studentRecords = getRecordsByStudentId(studentId);
        
        Map<String, Object> eligibility = new HashMap<>();
        
        if (studentRecords.isEmpty()) {
            eligibility.put("isEligible", false);
            eligibility.put("message", "No records found for student");
            return eligibility;
        }
        
        boolean allEligible = studentRecords.stream()
                .allMatch(AcademicRecord::getIsEligible);
        
        double avgAttendance = studentRecords.stream()
                .mapToInt(AcademicRecord::getAttendance)
                .average()
                .orElse(0.0);
        
        List<Map<String, Object>> failedSubjects = studentRecords.stream()
                .filter(record -> !record.getIsEligible())
                .map(record -> {
                    Map<String, Object> subject = new HashMap<>();
                    subject.put("subjectName", record.getSubjectName());
                    subject.put("marks", record.getMarks());
                    subject.put("attendance", record.getAttendance());
                    subject.put("grade", record.getGrade());
                    return subject;
                })
                .collect(Collectors.toList());
        
        eligibility.put("isEligible", allEligible && avgAttendance >= 75);
        eligibility.put("averageAttendance", Math.round(avgAttendance * 10.0) / 10.0);
        eligibility.put("totalSubjects", studentRecords.size());
        eligibility.put("passedSubjects", studentRecords.stream()
                .filter(AcademicRecord::getIsEligible)
                .count());
        eligibility.put("failedSubjects", failedSubjects);
        eligibility.put("attendanceRequirementMet", avgAttendance >= 75);
        
        return eligibility;
    }
    
    // Calculate student GPA
    public Map<String, Object> calculateStudentGPA(String studentId) {
        List<AcademicRecord> studentRecords = getRecordsByStudentId(studentId);
        
        Map<String, Object> gpaData = new HashMap<>();
        
        if (studentRecords.isEmpty()) {
            gpaData.put("gpa", 0.0);
            gpaData.put("message", "No records found for student");
            return gpaData;
        }
        
        // Overall GPA
        double overallGpa = studentRecords.stream()
                .mapToDouble(AcademicRecord::getGpaPoints)
                .average()
                .orElse(0.0);
        
        // Semester-wise GPA
        Map<Integer, Double> semesterGpa = studentRecords.stream()
                .collect(Collectors.groupingBy(
                    AcademicRecord::getSemester,
                    Collectors.averagingDouble(AcademicRecord::getGpaPoints)
                ));
        
        // Subject-wise GPA
        Map<String, Double> subjectGpa = studentRecords.stream()
                .collect(Collectors.groupingBy(
                    AcademicRecord::getSubjectName,
                    Collectors.averagingDouble(AcademicRecord::getGpaPoints)
                ));
        
        // Grade distribution
        Map<String, Long> gradeCount = studentRecords.stream()
                .collect(Collectors.groupingBy(AcademicRecord::getGrade, Collectors.counting()));
        
        gpaData.put("overallGpa", Math.round(overallGpa * 100.0) / 100.0);
        gpaData.put("semesterGpa", semesterGpa.entrySet().stream()
                .collect(Collectors.toMap(
                    e -> "Semester " + e.getKey(),
                    e -> Math.round(e.getValue() * 100.0) / 100.0
                )));
        gpaData.put("subjectGpa", subjectGpa.entrySet().stream()
                .collect(Collectors.toMap(
                    Map.Entry::getKey,
                    e -> Math.round(e.getValue() * 100.0) / 100.0
                )));
        gpaData.put("gradeDistribution", gradeCount);
        gpaData.put("totalCredits", studentRecords.size() * 3);
        gpaData.put("totalSubjects", studentRecords.size());
        
        return gpaData;
    }
}