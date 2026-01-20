package com.example.studentanalytics.dto;

public class StudentSummaryDTO {

    private int studentId;
    private double averageGpa;
    private int totalSubjects;
    private int passed;
    private int failed;

    public StudentSummaryDTO(int studentId, double averageGpa, int totalSubjects, int passed, int failed) {
        this.studentId = studentId;
        this.averageGpa = averageGpa;
        this.totalSubjects = totalSubjects;
        this.passed = passed;
        this.failed = failed;
    }

    public int getStudentId() {
        return studentId;
    }

    public double getAverageGpa() {
        return averageGpa;
    }

    public int getTotalSubjects() {
        return totalSubjects;
    }

    public int getPassed() {
        return passed;
    }

    public int getFailed() {
        return failed;
    }
}
