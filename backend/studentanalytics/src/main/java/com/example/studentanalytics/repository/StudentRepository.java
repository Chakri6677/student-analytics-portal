package com.example.studentanalytics.repository;

import com.example.studentanalytics.model.Student;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends MongoRepository<Student, String> {
    Optional<Student> findByStudentId(String studentId);
    Optional<Student> findByUserId(String userId);
    List<Student> findByIsEligible(Boolean isEligible, Sort sort);
    List<Student> findByDepartment(String department);
    List<Student> findByBatch(String batch);
    
    @Query("{'currentGpa': {$gte: ?0}}")
    List<Student> findByGpaGreaterThanEqual(Double gpa);
    
    // Find all students sorted by GPA
    List<Student> findAllByOrderByCurrentGpaDesc();
    
    // Find by name containing (search)
    List<Student> findByNameContainingIgnoreCase(String name);
    
    // Find by email
    Optional<Student> findByEmail(String email);
}