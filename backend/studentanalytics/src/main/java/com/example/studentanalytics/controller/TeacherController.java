package com.example.studentanalytics.controller;

import com.example.studentanalytics.model.AcademicRecord;
import com.example.studentanalytics.service.TeacherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teachers")
@RequiredArgsConstructor
@Tag(name = "Teacher", description = "Teacher-specific endpoints")
@SecurityRequirement(name = "bearerAuth")
public class TeacherController {
    
    private final TeacherService teacherService;
    
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get teacher dashboard")
    public ResponseEntity<?> getDashboard() {
        return ResponseEntity.ok(teacherService.getDashboardSummary());
    }
    
    @GetMapping("/students")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get all students")
    public ResponseEntity<?> getStudents() {
        return ResponseEntity.ok(teacherService.getStudents());
    }
    
    @GetMapping("/records")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get all academic records")
    public ResponseEntity<?> getRecords() {
        return ResponseEntity.ok(teacherService.getAllRecords());
    }
    
    @GetMapping("/summary")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get summary statistics")
    public ResponseEntity<?> getSummary() {
        return ResponseEntity.ok(teacherService.getSummaryStats());
    }
    
    @PostMapping("/records")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Create new academic record")
    public ResponseEntity<?> createRecord(@RequestBody AcademicRecord record) {
        return ResponseEntity.ok(teacherService.createRecord(record));
    }
    
    @PutMapping("/records/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Update academic record")
    public ResponseEntity<?> updateRecord(@PathVariable String id, @RequestBody AcademicRecord record) {
        return ResponseEntity.ok(teacherService.updateRecord(id, record));
    }
    
    @DeleteMapping("/records/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Delete academic record")
    public ResponseEntity<?> deleteRecord(@PathVariable String id) {
        teacherService.deleteRecord(id);
        return ResponseEntity.ok(Map.of("message", "Record deleted successfully"));
    }
    
    @GetMapping("/students/not-eligible")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get not eligible students")
    public ResponseEntity<?> getNotEligibleStudents() {
        return ResponseEntity.ok(teacherService.getNotEligibleStudents());
    }
    
    @GetMapping("/students/ranking")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get student ranking")
    public ResponseEntity<?> getStudentRanking() {
        return ResponseEntity.ok(teacherService.getStudentRanking());
    }
    
    @GetMapping("/records/subject-wise")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Get subject-wise analytics")
    public ResponseEntity<?> getSubjectWiseRecords() {
        return ResponseEntity.ok(teacherService.getSubjectWiseAnalytics());
    }
    
    @PostMapping("/records/csv")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Upload records via CSV (JSON)")
    public ResponseEntity<?> uploadCSV(@RequestBody List<AcademicRecord> records) {
        return ResponseEntity.ok(teacherService.bulkCreateRecords(records));
    }
    
    @PostMapping("/upload/csv")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Upload CSV file")
    public ResponseEntity<?> uploadCSVFile(@RequestParam("file") MultipartFile file) {
        try {
            List<AcademicRecord> records = teacherService.parseCSV(file);
            List<AcademicRecord> savedRecords = teacherService.bulkCreateRecords(records);
            
            return ResponseEntity.ok(Map.of(
                "message", "File uploaded successfully",
                "count", savedRecords.size(),
                "records", savedRecords
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                Map.of("error", e.getMessage())
            );
        }
    }
}