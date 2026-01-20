package com.example.studentanalytics.service;

import java.util.*;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.studentanalytics.dto.RecordDTO;
import com.example.studentanalytics.dto.StudentRankingDTO;
import com.example.studentanalytics.dto.SubjectAnalyticsDTO;
import com.example.studentanalytics.dto.TeacherSummaryDTO;
import com.example.studentanalytics.entity.Record;
import com.example.studentanalytics.repository.RecordRepository;

@Service
public class TeacherService {

    private final RecordRepository recordRepository;

    public TeacherService(RecordRepository recordRepository) {
        this.recordRepository = recordRepository;
    }

    public Record addOrUpdateRecord(RecordDTO dto) {

        Record record = recordRepository
                .findByStudentIdAndSubject(dto.getStudentId(), dto.getSubject())
                .orElse(new Record());

        record.setStudentId(dto.getStudentId());
        record.setSubject(dto.getSubject());
        record.setAttendance(dto.getAttendance());
        record.setMarks(dto.getMarks());

        if (dto.getAttendance() < 75) {
            record.setResult("FAIL");
            record.setGpa(0);
        } else {
            record.setGpa(calculateGpa(dto.getMarks()));
            record.setResult(dto.getMarks() >= 40 ? "PASS" : "FAIL");
        }

        return recordRepository.save(record);
    }

    private double calculateGpa(int marks) {
        if (marks >= 90) return 10;
        if (marks >= 81) return 9;
        if (marks >= 71) return 8;
        if (marks >= 61) return 7;
        if (marks >= 51) return 6;
        if (marks >= 41) return 5;
        return 0;
    }

    public TeacherSummaryDTO getSummary() {

        List<Record> records = recordRepository.findAll();

        long total = records.size();
        long pass = records.stream()
                .filter(r -> "PASS".equals(r.getResult()))
                .count();

        double avgGpa = records.stream()
                .mapToDouble(Record::getGpa)
                .average()
                .orElse(0);

        return new TeacherSummaryDTO(total, pass, avgGpa);
    }

    public List<StudentRankingDTO> getStudentRanking() {

        Map<Integer, List<Record>> grouped =
                recordRepository.findAll()
                        .stream()
                        .collect(Collectors.groupingBy(Record::getStudentId));

        List<StudentRankingDTO> ranking = grouped.entrySet()
                .stream()
                .map(e -> new StudentRankingDTO(
                        e.getKey(),
                        e.getValue().stream()
                                .mapToDouble(Record::getGpa)
                                .average()
                                .orElse(0),
                        0
                ))
                .sorted((a, b) -> Double.compare(b.getAvgGpa(), a.getAvgGpa()))
                .toList();

        List<StudentRankingDTO> result = new ArrayList<>();
        for (int i = 0; i < ranking.size(); i++) {
            result.add(new StudentRankingDTO(
                    ranking.get(i).getStudentId(),
                    ranking.get(i).getAvgGpa(),
                    i + 1
            ));
        }
        return result;
    }

    public List<SubjectAnalyticsDTO> getSubjectAnalytics() {

        Map<String, List<Record>> grouped =
                recordRepository.findAll()
                        .stream()
                        .collect(Collectors.groupingBy(Record::getSubject));

        return grouped.entrySet()
                .stream()
                .map(e -> {
                    double avgMarks = e.getValue().stream()
                            .mapToInt(Record::getMarks)
                            .average()
                            .orElse(0);

                    long passCount = e.getValue().stream()
                            .filter(r -> "PASS".equals(r.getResult()))
                            .count();

                    double passPercentage =
                            (passCount * 100.0) / e.getValue().size();

                    return new SubjectAnalyticsDTO(
                            e.getKey(),
                            avgMarks,
                            passPercentage
                    );
                })
                .toList();
    }
}
