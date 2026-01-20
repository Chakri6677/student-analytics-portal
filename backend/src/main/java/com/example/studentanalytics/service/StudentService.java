package com.example.studentanalytics.service;

import com.example.studentanalytics.dto.StudentSummaryDTO;
import com.example.studentanalytics.entity.Record;
import com.example.studentanalytics.repository.RecordRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    @Autowired
    private RecordRepository recordRepository;

    public List<Record> getStudentRecords(int studentId) {
        return recordRepository.findByStudentId(studentId);
    }

    public StudentSummaryDTO getStudentSummary(int studentId) {

        List<Record> records = recordRepository.findByStudentId(studentId);

        if (records.isEmpty()) {
            return new StudentSummaryDTO(studentId, 0.0, 0, 0, 0);
        }

        double totalGpa = 0;
        int passed = 0;
        int failed = 0;

        for (Record r : records) {
            totalGpa += r.getGpa();
            if ("PASS".equalsIgnoreCase(r.getResult())) {
                passed++;
            } else {
                failed++;
            }
        }

        double avgGpa = totalGpa / records.size();

        return new StudentSummaryDTO(
                studentId,
                Math.round(avgGpa * 100.0) / 100.0,
                records.size(),
                passed,
                failed
        );
    }
}
