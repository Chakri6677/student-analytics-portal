package com.example.studentanalytics.controller;

import com.example.studentanalytics.model.AcademicRecord;
import com.example.studentanalytics.service.RecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/records")
@RequiredArgsConstructor
@Tag(name = "Records", description = "Academic Records Management")
@SecurityRequirement(name = "bearerAuth")
public class RecordController {
    
    private final RecordService recordService;
    
    // GET ALL RECORDS (Teachers can access all, Students only their own)
    @GetMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Get all academic records", 
               description = "Teachers can see all records, students only see their own")
    public ResponseEntity<?> getAllRecords(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            Authentication authentication) {
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? 
                   Sort.by(sortBy).ascending() : 
                   Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<AcademicRecord> recordsPage = recordService.getAllRecords(pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("records", recordsPage.getContent());
        response.put("currentPage", recordsPage.getNumber());
        response.put("totalItems", recordsPage.getTotalElements());
        response.put("totalPages", recordsPage.getTotalPages());
        
        return ResponseEntity.ok(response);
    }
    
    // GET RECORD BY ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Get record by ID")
    public ResponseEntity<?> getRecordById(@PathVariable String id) {
        AcademicRecord record = recordService.getRecordById(id);
        return ResponseEntity.ok(record);
    }
    
    // CREATE RECORD (Teacher only)
    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Create new academic record (Teacher only)")
    public ResponseEntity<?> createRecord(@RequestBody AcademicRecord record) {
        AcademicRecord createdRecord = recordService.createRecord(record);
        return ResponseEntity.ok(createdRecord);
    }
    
    // UPDATE RECORD (Teacher only)
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Update academic record (Teacher only)")
    public ResponseEntity<?> updateRecord(@PathVariable String id, @RequestBody AcademicRecord record) {
        AcademicRecord updatedRecord = recordService.updateRecord(id, record);
        return ResponseEntity.ok(updatedRecord);
    }
    
    // DELETE RECORD (Teacher only)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Delete academic record (Teacher only)")
    public ResponseEntity<?> deleteRecord(@PathVariable String id) {
        recordService.deleteRecord(id);
        return ResponseEntity.ok(Map.of("message", "Record deleted successfully"));
    }
    
    // GET RECORDS BY STUDENT ID
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Get records by student ID")
    public ResponseEntity<?> getRecordsByStudentId(@PathVariable String studentId) {
        List<AcademicRecord> records = recordService.getRecordsByStudentId(studentId);
        return ResponseEntity.ok(records);
    }
    
    // GET RECORDS BY SUBJECT
    @GetMapping("/subject/{subjectName}")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Get records by subject name")
    public ResponseEntity<?> getRecordsBySubject(@PathVariable String subjectName) {
        List<AcademicRecord> records = recordService.getRecordsBySubject(subjectName);
        return ResponseEntity.ok(records);
    }
    
    // GET RECORDS BY SEMESTER
    @GetMapping("/semester/{semester}")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Get records by semester")
    public ResponseEntity<?> getRecordsBySemester(@PathVariable Integer semester) {
        List<AcademicRecord> records = recordService.getRecordsBySemester(semester);
        return ResponseEntity.ok(records);
    }
    
    // SEARCH RECORDS
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Search records with filters")
    public ResponseEntity<?> searchRecords(
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String subjectName,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) Integer minMarks,
            @RequestParam(required = false) Integer maxMarks,
            @RequestParam(required = false) Boolean isEligible) {
        
        List<AcademicRecord> records = recordService.searchRecords(
            studentId, subjectName, semester, minMarks, maxMarks, isEligible);
        
        return ResponseEntity.ok(records);
    }
    
    // GET STATISTICS
    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Get records statistics")
    public ResponseEntity<?> getStatistics() {
        Map<String, Object> stats = recordService.getStatistics();
        return ResponseEntity.ok(stats);
    }
    
    // BULK CREATE RECORDS (Teacher only)
    @PostMapping("/bulk")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Bulk create records (Teacher only)")
    public ResponseEntity<?> bulkCreateRecords(@RequestBody List<AcademicRecord> records) {
        List<AcademicRecord> createdRecords = recordService.bulkCreateRecords(records);
        return ResponseEntity.ok(Map.of(
            "message", "Records created successfully",
            "count", createdRecords.size(),
            "records", createdRecords
        ));
    }
    
    // GET ELIGIBILITY STATUS
    @GetMapping("/eligibility/{studentId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Check student eligibility status")
    public ResponseEntity<?> checkEligibility(@PathVariable String studentId) {
        Map<String, Object> eligibility = recordService.checkStudentEligibility(studentId);
        return ResponseEntity.ok(eligibility);
    }
    
    // GET GPA CALCULATION
    @GetMapping("/gpa/{studentId}")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    @Operation(summary = "Calculate student GPA")
    public ResponseEntity<?> calculateGPA(@PathVariable String studentId) {
        Map<String, Object> gpaData = recordService.calculateStudentGPA(studentId);
        return ResponseEntity.ok(gpaData);
    }
}