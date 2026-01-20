package com.example.studentanalytics.controller;

import com.example.studentanalytics.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@Tag(name = "Student", description = "Student-specific endpoints")
@SecurityRequirement(name = "bearerAuth")
public class StudentController {
    
    private final StudentService studentService;
    
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get student dashboard")
    public ResponseEntity<?> getDashboard(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getStudentDashboard(username));
    }
    
    @GetMapping("/records")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get student's academic records")
    public ResponseEntity<?> getRecords(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getStudentRecords(username));
    }
    
    @GetMapping("/summary")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get student summary")
    public ResponseEntity<?> getSummary(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getStudentSummary(username));
    }
    
    @GetMapping("/subject-analytics")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get subject analytics")
    public ResponseEntity<?> getSubjectAnalytics(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getSubjectAnalytics(username));
    }
    
    @GetMapping("/ranking")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get student ranking")
    public ResponseEntity<?> getRanking() {
        return ResponseEntity.ok(studentService.getRanking());
    }
    
    @GetMapping("/gpa-chart")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get GPA history chart data")
    public ResponseEntity<?> getGpaChart(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getGpaHistory(username));
    }
    
    @GetMapping("/attendance-summary")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get attendance summary")
    public ResponseEntity<?> getAttendanceSummary(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getAttendanceSummary(username));
    }
    
    @GetMapping("/profile")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get student profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.getStudentProfile(username));
    }
    
    @PutMapping("/profile")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Update student profile")
    public ResponseEntity<?> updateProfile(Authentication authentication, @RequestBody Map<String, Object> profileData) {
        String username = authentication.getName();
        return ResponseEntity.ok(studentService.updateProfile(username, profileData));
    }
}