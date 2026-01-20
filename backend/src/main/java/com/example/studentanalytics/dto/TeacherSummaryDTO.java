package com.example.studentanalytics.dto;

public class TeacherSummaryDTO {

    private long totalRecords;
    private long passedCount;
    private double averageGpa;

    public TeacherSummaryDTO(long totalRecords, long passedCount, double averageGpa) {
        this.totalRecords = totalRecords;
        this.passedCount = passedCount;
        this.averageGpa = averageGpa;
    }

    public long getTotalRecords() {
        return totalRecords;
    }

    public long getPassedCount() {
        return passedCount;
    }

    public double getAverageGpa() {
        return averageGpa;
    }
}
