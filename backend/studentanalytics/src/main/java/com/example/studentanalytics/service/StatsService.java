package com.example.studentanalytics.service;

import com.example.studentanalytics.model.AcademicRecord;
import com.example.studentanalytics.model.Student;
import com.example.studentanalytics.repository.RecordRepository;
import com.example.studentanalytics.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class StatsService {
    
    private final StudentRepository studentRepository;
    private final RecordRepository recordRepository;
    
    public void updateStudentStats(String studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        List<AcademicRecord> studentRecords = recordRepository.findByStudentId(student.getId());
        
        if (!studentRecords.isEmpty()) {
            double avgMarks = studentRecords.stream()
                    .mapToInt(AcademicRecord::getMarks)
                    .average()
                    .orElse(0.0);
            
            double avgAttendance = studentRecords.stream()
                    .mapToInt(AcademicRecord::getAttendance)
                    .average()
                    .orElse(0.0);
            
            double avgGpa = studentRecords.stream()
                    .mapToDouble(AcademicRecord::getGpaPoints)
                    .average()
                    .orElse(0.0);
            
            boolean isEligible = studentRecords.stream()
                    .allMatch(AcademicRecord::getIsEligible) && avgAttendance >= 75;
            
            student.setAvgMarks(Math.round(avgMarks * 10.0) / 10.0);
            student.setAvgAttendance(Math.round(avgAttendance * 10.0) / 10.0);
            student.setCurrentGpa(Math.round(avgGpa * 100.0) / 100.0);
            student.setIsEligible(isEligible);
            student.setUpdatedAt(new Date());
            
            studentRepository.save(student);
        }
    }
    
    public void updateAllStudentsStats() {
        List<Student> students = studentRepository.findAll();
        for (Student student : students) {
            updateStudentStats(student.getId());
        }
    }
    
    public Map<String, Object> getStudentStatistics(String studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        List<AcademicRecord> records = recordRepository.findByStudentId(student.getId());
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("studentId", student.getStudentId());
        stats.put("studentName", student.getName());
        stats.put("currentGpa", student.getCurrentGpa());
        stats.put("avgAttendance", student.getAvgAttendance());
        stats.put("avgMarks", student.getAvgMarks());
        stats.put("isEligible", student.getIsEligible());
        stats.put("totalSubjects", records.size());
        stats.put("passedSubjects", records.stream()
                .filter(AcademicRecord::getIsEligible)
                .count());
        
        return stats;
    }
    
    public Map<String, Object> getClassStatistics() {
        List<Student> students = studentRepository.findAll();
        List<AcademicRecord> allRecords = recordRepository.findAll();
        
        Map<String, Object> stats = new HashMap<>();
        
        // Student counts
        stats.put("totalStudents", students.size());
        stats.put("eligibleStudents", students.stream()
                .filter(Student::getIsEligible)
                .count());
        
        // Average stats
        double avgGpa = students.stream()
                .mapToDouble(s -> s.getCurrentGpa() != null ? s.getCurrentGpa() : 0)
                .average()
                .orElse(0.0);
        
        double avgAttendance = students.stream()
                .mapToDouble(s -> s.getAvgAttendance() != null ? s.getAvgAttendance() : 0)
                .average()
                .orElse(0.0);
        
        stats.put("averageGpa", Math.round(avgGpa * 100.0) / 100.0);
        stats.put("averageAttendance", Math.round(avgAttendance * 10.0) / 10.0);
        
        // Record stats
        stats.put("totalRecords", allRecords.size());
        stats.put("eligibleRecords", allRecords.stream()
                .filter(AcademicRecord::getIsEligible)
                .count());
        
        return stats;
    }
}