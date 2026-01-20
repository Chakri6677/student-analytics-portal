package com.example.studentanalytics.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "students")
public class Student {
    @Id
    private String id;
    
    @Indexed(unique = true)
    private String studentId;
    
    private String name;
    private String email;
    private String department;
    private String batch;
    
    private Integer semester = 1;
    
    private Double currentGpa = 0.0;
    private Double avgAttendance = 0.0;
    private Double avgMarks = 0.0;
    private Integer rank = 0;
    private Boolean isEligible = false;
    
    @DocumentReference
    private User user;
    
    private Date createdAt;
    private Date updatedAt;
    
    // Helper method to calculate eligibility
    public void calculateEligibility() {
        if (this.avgAttendance == null || this.currentGpa == null) {
            this.isEligible = false;
            return;
        }
        this.isEligible = (this.avgAttendance >= 75) && (this.currentGpa >= 5.0);
    }
    
    // Helper method to update stats
    public void updateStats(Double avgMarks, Double avgAttendance, Double currentGpa) {
        if (avgMarks != null) {
            this.avgMarks = avgMarks;
        }
        if (avgAttendance != null) {
            this.avgAttendance = avgAttendance;
        }
        if (currentGpa != null) {
            this.currentGpa = currentGpa;
        }
        calculateEligibility();
        this.updatedAt = new Date();
    }
}