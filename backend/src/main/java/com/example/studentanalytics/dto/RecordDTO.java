package com.example.studentanalytics.dto;

public class RecordDTO {

    private int studentId;
    private String subject;
    private int attendance;
    private int marks;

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
}
