package com.example.studentanalytics.service;

import com.example.studentanalytics.entity.Record;
import com.example.studentanalytics.repository.RecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class RecordService {

    @Autowired
    private RecordRepository recordRepository;

    public Record saveRecord(Record record) {

        double gpa = 0.0;
        String result = "FAIL";

        // 🔴 Attendance rule
        if (record.getAttendance() < 75) {
            record.setGpa(0.0);
            record.setResult("FAIL");
            return recordRepository.save(record);
        }

        int marks = record.getMarks();

        // 🟢 GPA calculation
        if (marks >= 90) gpa = 10.0;
        else if (marks >= 80) gpa = 9.0;
        else if (marks >= 70) gpa = 8.0;
        else if (marks >= 60) gpa = 7.0;
        else if (marks >= 50) gpa = 6.0;
        else gpa = 0.0;

        // 🟢 Result decision
        result = gpa > 0 ? "PASS" : "FAIL";

        // ⭐ NPTEL bonus
        if ("NPTEL".equalsIgnoreCase(record.getSubject()) && marks >= 90) {
            gpa += 0.2;
            if (gpa > 10.0) gpa = 10.0;
        }

        record.setGpa(gpa);
        record.setResult(result);

        return recordRepository.save(record);
    }
}
