package com.example.studentanalytics.controller;

import com.example.studentanalytics.dto.StudentRecordsResponse;
import com.example.studentanalytics.dto.StudentSummaryDTO;
import com.example.studentanalytics.entity.Record;
import com.example.studentanalytics.service.StudentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/records/{studentId}")
    public StudentRecordsResponse getStudentRecords(@PathVariable int studentId) {

        List<Record> records = studentService.getStudentRecords(studentId);

        if (records.isEmpty()) {
            return new StudentRecordsResponse(
                    "No records found for this student",
                    records
            );
        }

        return new StudentRecordsResponse(
                "Records fetched successfully",
                records
        );
    }

    // ✅ SUMMARY API
    @GetMapping("/summary/{studentId}")
    public StudentSummaryDTO getStudentSummary(@PathVariable int studentId) {
        return studentService.getStudentSummary(studentId);
    }
}
