package com.example.studentanalytics.dto;

public class SubjectAnalyticsDTO {

    private String subject;
    private double averageMarks;
    private double passPercentage;

    public SubjectAnalyticsDTO(String subject, double averageMarks, double passPercentage) {
        this.subject = subject;
        this.averageMarks = averageMarks;
        this.passPercentage = passPercentage;
    }

    public String getSubject() {
        return subject;
    }

    public double getAverageMarks() {
        return averageMarks;
    }

    public double getPassPercentage() {
        return passPercentage;
    }
}
