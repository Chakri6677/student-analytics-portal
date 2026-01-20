package com.example.studentanalytics.service;

import com.example.studentanalytics.model.AcademicRecord;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GpaService {
    
    public Double calculateSemesterGPA(List<AcademicRecord> records) {
        if (records == null || records.isEmpty()) {
            return 0.0;
        }
        
        double totalGpa = records.stream()
                .mapToDouble(AcademicRecord::getGpaPoints)
                .sum();
        
        return Math.round((totalGpa / records.size()) * 100.0) / 100.0;
    }
    
    public Double calculateCumulativeGPA(List<AcademicRecord> allRecords) {
        if (allRecords == null || allRecords.isEmpty()) {
            return 0.0;
        }
        
        double totalGpa = allRecords.stream()
                .mapToDouble(AcademicRecord::getGpaPoints)
                .sum();
        
        return Math.round((totalGpa / allRecords.size()) * 100.0) / 100.0;
    }
    
    public String getGradeFromGPA(Double gpa) {
        if (gpa >= 9.0) return "A+";
        else if (gpa >= 8.0) return "A";
        else if (gpa >= 7.0) return "B+";
        else if (gpa >= 6.0) return "B";
        else if (gpa >= 5.0) return "C";
        else if (gpa >= 4.0) return "D";
        else return "F";
    }
    
    public String getPerformanceRemarks(Double gpa) {
        if (gpa >= 9.0) return "Outstanding performance";
        else if (gpa >= 8.0) return "Excellent performance";
        else if (gpa >= 7.0) return "Very good performance";
        else if (gpa >= 6.0) return "Good performance";
        else if (gpa >= 5.0) return "Satisfactory";
        else return "Needs improvement";
    }
    
    public Double getGpaFromGrade(String grade) {
        switch (grade) {
            case "S": return 10.0;
            case "A": return 9.0;
            case "B": return 8.0;
            case "C": return 7.0;
            case "D": return 6.0;
            case "E": return 5.0;
            case "F": return 0.0;
            default: return 0.0;
        }
    }
}