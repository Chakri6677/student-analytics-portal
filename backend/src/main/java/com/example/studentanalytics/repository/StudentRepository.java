package com.example.studentanalytics.repository;

import com.example.studentanalytics.entity.Student;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface StudentRepository extends MongoRepository<Student, Integer> {
}
