package com.example.studentanalytics.dto;

import com.example.studentanalytics.entity.Record;
import java.util.List;

public class StudentRecordsResponse {

    private String message;
    private List<Record> records;

    public StudentRecordsResponse(String message, List<Record> records) {
        this.message = message;
        this.records = records;
    }

    public String getMessage() {
        return message;
    }

    public List<Record> getRecords() {
        return records;
    }
}
