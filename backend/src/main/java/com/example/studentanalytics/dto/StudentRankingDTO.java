package com.example.studentanalytics.dto;

public class StudentRankingDTO {

    private int studentId;
    private double avgGpa;
    private int rank;

    public StudentRankingDTO(int studentId, double avgGpa, int rank) {
        this.studentId = studentId;
        this.avgGpa = avgGpa;
        this.rank = rank;
    }

    public int getStudentId() {
        return studentId;
    }

    public double getAvgGpa() {
        return avgGpa;
    }

    public int getRank() {
        return rank;
    }
}
