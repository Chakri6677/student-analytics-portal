package com.example.studentanalytics.repository;

import com.example.studentanalytics.model.AcademicRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecordRepository extends MongoRepository<AcademicRecord, String> {
    
    // Find by student ID
    List<AcademicRecord> findByStudentId(String studentId);
    
    // Find by student ID with pagination
    Page<AcademicRecord> findByStudentId(String studentId, Pageable pageable);
    
    // Find by subject name
    List<AcademicRecord> findBySubjectName(String subjectName);
    
    // Find by semester
    List<AcademicRecord> findBySemester(Integer semester);
    
    // Find by eligibility status
    List<AcademicRecord> findByIsEligible(Boolean isEligible);
    
    // Count by subject
    long countBySubjectName(String subjectName);
    
    // Check if student has records
    boolean existsByStudentId(String studentId);
    
    // Find records with marks greater than
    List<AcademicRecord> findByMarksGreaterThan(Integer marks);
    
    // Find records with attendance less than
    List<AcademicRecord> findByAttendanceLessThan(Integer attendance);
    
    // Find records with marks between
    List<AcademicRecord> findByMarksBetween(Integer minMarks, Integer maxMarks);
    
    // Find records with attendance between
    List<AcademicRecord> findByAttendanceBetween(Integer minAttendance, Integer maxAttendance);
    
    // Find records by student ID and semester
    List<AcademicRecord> findByStudentIdAndSemester(String studentId, Integer semester);
    
    // Find records by student ID and subject name
    List<AcademicRecord> findByStudentIdAndSubjectName(String studentId, String subjectName);
    
    // Find records by student ID and eligibility
    List<AcademicRecord> findByStudentIdAndIsEligible(String studentId, Boolean isEligible);
}