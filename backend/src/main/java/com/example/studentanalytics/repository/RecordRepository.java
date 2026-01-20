package com.example.studentanalytics.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.example.studentanalytics.entity.Record;

public interface RecordRepository extends MongoRepository<Record, String> {

    List<Record> findByStudentId(int studentId);

    Optional<Record> findByStudentIdAndSubject(int studentId, String subject);
}
