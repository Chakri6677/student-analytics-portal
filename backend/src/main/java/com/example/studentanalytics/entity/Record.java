package com.example.studentanalytics.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "records")
public class Record {

    @Id
    private String id;

    private int studentId;
    private String subject;
    private int attendance;
    private int marks;
    private String result;
    private double gpa;

    public String getId() {
        return id;
    }

    public int getStudentId() {
        return studentId;
    }

    public String getSubject() {
        return subject;
    }

    public int getAttendance() {
        return attendance;
    }

    public int getMarks() {
        return marks;
    }

    public String getResult() {
        return result;
    }

    public double getGpa() {
        return gpa;
    }

    public void setStudentId(int studentId) {
        this.studentId = studentId;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public void setAttendance(int attendance) {
        this.attendance = attendance;
    }

    public void setMarks(int marks) {
        this.marks = marks;
    }

    public void setResult(String result) {
        this.result = result;
    }

    public void setGpa(double gpa) {
        this.gpa = gpa;
    }
}
