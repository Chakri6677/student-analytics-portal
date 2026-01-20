package com.example.studentanalytics.service;

import com.example.studentanalytics.model.*;
import com.example.studentanalytics.repository.RecordRepository;
import com.example.studentanalytics.repository.StudentRepository;
import com.example.studentanalytics.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.io.Reader;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeacherService {
    
    private final StudentRepository studentRepository;
    private final RecordRepository recordRepository;
    private final UserRepository userRepository;
    private final StatsService statsService;
    
    public Map<String, Object> getDashboardSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        long totalStudents = studentRepository.count();
        long totalRecords = recordRepository.count();
        
        // Calculate eligible students
        long eligibleStudents = studentRepository.findByIsEligible(true, Sort.unsorted()).size();
        
        // Calculate average GPA
        double avgGpa = studentRepository.findAll().stream()
                .mapToDouble(s -> s.getCurrentGpa() != null ? s.getCurrentGpa() : 0)
                .average()
                .orElse(0.0);
        
        summary.put("totalStudents", totalStudents);
        summary.put("totalRecords", totalRecords);
        summary.put("eligibleStudents", eligibleStudents);
        summary.put("averageGpa", Math.round(avgGpa * 100.0) / 100.0);
        
        return summary;
    }
    
    public List<AcademicRecord> getAllRecords() {
        return recordRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }
    
    public Map<String, Object> getSummaryStats() {
        return statsService.getClassStatistics();
    }
    
    public List<Map<String, Object>> getStudents() {
        return studentRepository.findAll().stream()
                .map(student -> {
                    Map<String, Object> studentMap = new HashMap<>();
                    studentMap.put("id", student.getId());
                    studentMap.put("studentId", student.getStudentId());
                    studentMap.put("name", student.getName());
                    studentMap.put("email", student.getEmail());
                    studentMap.put("department", student.getDepartment());
                    studentMap.put("batch", student.getBatch());
                    studentMap.put("semester", student.getSemester());
                    studentMap.put("currentGpa", student.getCurrentGpa());
                    studentMap.put("avgAttendance", student.getAvgAttendance());
                    studentMap.put("avgMarks", student.getAvgMarks());
                    studentMap.put("isEligible", student.getIsEligible());
                    studentMap.put("rank", student.getRank());
                    return studentMap;
                })
                .collect(Collectors.toList());
    }
    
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
    
    public List<Map<String, Object>> getNotEligibleStudents() {
        return studentRepository.findByIsEligible(false, Sort.by(Sort.Direction.DESC, "currentGpa")).stream()
                .map(student -> {
                    Map<String, Object> studentData = new HashMap<>();
                    studentData.put("id", student.getId());
                    studentData.put("studentId", student.getStudentId());
                    studentData.put("name", student.getName());
                    studentData.put("avgMarks", student.getAvgMarks());
                    studentData.put("avgAttendance", student.getAvgAttendance());
                    studentData.put("gpa", student.getCurrentGpa());
                    studentData.put("isEligible", student.getIsEligible());
                    return studentData;
                })
                .collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getStudentRanking() {
        List<Student> students = studentRepository.findAllByOrderByCurrentGpaDesc();
        
        List<Map<String, Object>> ranking = new ArrayList<>();
        for (int i = 0; i < students.size(); i++) {
            Student student = students.get(i);
            Map<String, Object> studentData = new HashMap<>();
            studentData.put("id", student.getId());
            studentData.put("studentId", student.getStudentId());
            studentData.put("name", student.getName());
            studentData.put("gpa", student.getCurrentGpa());
            studentData.put("avgAttendance", student.getAvgAttendance());
            studentData.put("avgMarks", student.getAvgMarks());
            studentData.put("isEligible", student.getIsEligible());
            studentData.put("rank", i + 1);
            ranking.add(studentData);
        }
        
        return ranking;
    }
    
    public List<SubjectAnalytics> getSubjectWiseAnalytics() {
        List<AcademicRecord> allRecords = recordRepository.findAll();
        
        Map<String, List<AcademicRecord>> recordsBySubject = allRecords.stream()
                .collect(Collectors.groupingBy(AcademicRecord::getSubjectName));
        
        List<SubjectAnalytics> analytics = new ArrayList<>();
        
        for (Map.Entry<String, List<AcademicRecord>> entry : recordsBySubject.entrySet()) {
            String subject = entry.getKey();
            List<AcademicRecord> records = entry.getValue();
            
            double avgMarks = records.stream()
                    .mapToInt(AcademicRecord::getMarks)
                    .average()
                    .orElse(0.0);
            
            double avgAttendance = records.stream()
                    .mapToInt(AcademicRecord::getAttendance)
                    .average()
                    .orElse(0.0);
            
            long passed = records.stream()
                    .filter(AcademicRecord::getIsEligible)
                    .count();
            
            SubjectAnalytics subjectAnalytics = new SubjectAnalytics();
            subjectAnalytics.setSubjectName(subject);
            subjectAnalytics.setAverageMarks(Math.round(avgMarks * 10.0) / 10.0);
            subjectAnalytics.setAverageAttendance(Math.round(avgAttendance * 10.0) / 10.0);
            subjectAnalytics.setStudentCount(records.size());
            subjectAnalytics.setPassedStudents((int) passed);
            subjectAnalytics.setIsEligible(passed > 0);
            
            analytics.add(subjectAnalytics);
        }
        
        return analytics;
    }
    
    public List<AcademicRecord> parseCSV(MultipartFile file) throws Exception {
        List<AcademicRecord> records = new ArrayList<>();
        
        try (Reader reader = new InputStreamReader(file.getInputStream());
             CSVParser csvParser = new CSVParser(reader, 
                 CSVFormat.DEFAULT
                     .withFirstRecordAsHeader()
                     .withIgnoreHeaderCase()
                     .withTrim())) {
            
            for (CSVRecord csvRecord : csvParser) {
                try {
                    AcademicRecord record = new AcademicRecord();
                    
                    String studentId = csvRecord.get("studentId");
                    record.setStudentId(studentId);
                    
                    record.setSubjectName(csvRecord.get("subjectName"));
                    record.setSemester(Integer.parseInt(csvRecord.get("semester")));
                    record.setMarks(Integer.parseInt(csvRecord.get("marks")));
                    record.setAttendance(Integer.parseInt(csvRecord.get("attendance")));
                    
                    // Auto-calculate grade, GPA, and eligibility
                    record.calculateAll();
                    
                    records.add(record);
                } catch (Exception e) {
                    System.err.println("Error parsing CSV row: " + e.getMessage());
                }
            }
        }
        
        return records;
    }
    
    public AcademicRecord updateRecord(String id, AcademicRecord record) {
        AcademicRecord existingRecord = recordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found with ID: " + id));
        
        existingRecord.setMarks(record.getMarks());
        existingRecord.setAttendance(record.getAttendance());
        existingRecord.setSubjectName(record.getSubjectName());
        existingRecord.setSemester(record.getSemester());
        
        existingRecord.calculateAll();
        
        AcademicRecord updatedRecord = recordRepository.save(existingRecord);
        
        statsService.updateStudentStats(existingRecord.getStudent().getId());
        
        return updatedRecord;
    }
    
    public void deleteRecord(String id) {
        AcademicRecord record = recordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found with ID: " + id));
        
        String studentId = record.getStudent().getId();
        
        recordRepository.deleteById(id);
        
        statsService.updateStudentStats(studentId);
    }
    
    public List<AcademicRecord> bulkCreateRecords(List<AcademicRecord> records) {
        List<AcademicRecord> savedRecords = new ArrayList<>();
        Set<String> updatedStudents = new HashSet<>();
        
        for (AcademicRecord record : records) {
            try {
                Student student = studentRepository.findByStudentId(record.getStudentId())
                        .orElseThrow(() -> new RuntimeException("Student not found: " + record.getStudentId()));
                
                record.setStudent(student);
                
                AcademicRecord savedRecord = recordRepository.save(record);
                savedRecords.add(savedRecord);
                
                updatedStudents.add(student.getId());
                
            } catch (Exception e) {
                System.err.println("Error saving record for student " + 
                    record.getStudentId() + ": " + e.getMessage());
            }
        }
        
        for (String studentId : updatedStudents) {
            statsService.updateStudentStats(studentId);
        }
        
        return savedRecords;
    }
}