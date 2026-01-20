package com.example.studentanalytics.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubjectAnalytics {
    private String subjectName;
    private Double averageMarks;
    private Double averageAttendance;
    private Integer studentCount;
    private Integer passedStudents;
    private Boolean isEligible;
}