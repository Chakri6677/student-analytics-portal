package com.example.studentanalytics.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.studentanalytics.dto.RecordDTO;
import com.example.studentanalytics.dto.StudentRankingDTO;
import com.example.studentanalytics.dto.SubjectAnalyticsDTO;
import com.example.studentanalytics.dto.TeacherSummaryDTO;
import com.example.studentanalytics.entity.Record;
import com.example.studentanalytics.service.TeacherService;

@RestController
@RequestMapping("/api/teacher")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    @PostMapping("/record")
    public Record addOrUpdateRecord(@RequestBody RecordDTO dto) {
        return teacherService.addOrUpdateRecord(dto);
    }

    @GetMapping("/summary")
    public TeacherSummaryDTO getSummary() {
        return teacherService.getSummary();
    }

    @GetMapping("/ranking")
    public List<StudentRankingDTO> getStudentRanking() {
        return teacherService.getStudentRanking();
    }

    @GetMapping("/subject-analytics")
    public List<SubjectAnalyticsDTO> getSubjectAnalytics() {
        return teacherService.getSubjectAnalytics();
    }
}
