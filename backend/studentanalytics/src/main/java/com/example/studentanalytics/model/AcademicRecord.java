package com.example.studentanalytics.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "academic_records")
public class AcademicRecord {
    @Id
    private String id;
    
    @DocumentReference
    @JsonIgnore
    private Student student;
    
    private String studentId;
    
    private String subjectName;
    private Integer semester;
    private Integer marks;
    private Integer attendance;
    private String grade;
    private Double gpaPoints;
    private Boolean isEligible;
    
    @CreatedDate
    private Date createdAt;
    
    @LastModifiedDate
    private Date updatedAt;
    
    // Calculate grade based on marks
    public String calculateGrade() {
        if (marks == null) return "F";
        if (marks >= 90) return "S";
        else if (marks >= 80) return "A";
        else if (marks >= 70) return "B";
        else if (marks >= 60) return "C";
        else if (marks >= 50) return "D";
        else if (marks >= 40) return "E";
        else return "F";
    }
    
    // Calculate GPA from grade
    public Double calculateGPA() {
        if (grade == null) {
            grade = calculateGrade();
        }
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
    
    // Check eligibility based on attendance and grade
    public Boolean checkEligibility() {
        if (attendance == null || marks == null) return false;
        return (attendance >= 75) && (marks >= 40);
    }
    
    // Auto-calculate everything
    public void calculateAll() {
        if (this.grade == null) {
            this.grade = calculateGrade();
        }
        if (this.gpaPoints == null) {
            this.gpaPoints = calculateGPA();
        }
        if (this.isEligible == null) {
            this.isEligible = checkEligibility();
        }
        this.updatedAt = new Date();
        if (this.createdAt == null) {
            this.createdAt = new Date();
        }
    }
}