package com.example.studentanalytics.controller;

import com.example.studentanalytics.model.User;
import com.example.studentanalytics.service.AuthService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegistrationRequest request) {
        try {
            System.out.println("Registration attempt for: " + request.getUsername());
            
            // Validate required fields
            if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
                throw new RuntimeException("Username is required");
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                throw new RuntimeException("Password is required");
            }
            if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
                throw new RuntimeException("Email is required");
            }
            if (request.getRole() == null || request.getRole().trim().isEmpty()) {
                throw new RuntimeException("Role is required");
            }
            
            // Validate role
            String role = request.getRole().toUpperCase();
            if (!role.equals("STUDENT") && !role.equals("TEACHER")) {
                throw new RuntimeException("Role must be either STUDENT or TEACHER");
            }
            
            // Validate studentId for STUDENT role
            if ("STUDENT".equals(role) && (request.getStudentId() == null || request.getStudentId().trim().isEmpty())) {
                throw new RuntimeException("Student ID is required for STUDENT role");
            }
            
            // Check if username already exists
            if (authService.userExists(request.getUsername())) {
                throw new RuntimeException("Username already exists");
            }
            
            // Check if email already exists
            if (authService.userExistsByEmail(request.getEmail())) {
                throw new RuntimeException("Email already exists");
            }
            
            // Create user
            User user = new User();
            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setUsername(request.getUsername());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setRole(role);
            user.setStudentId("STUDENT".equals(role) ? request.getStudentId() : null);
            user.setCreatedAt(new Date());
            user.setUpdatedAt(new Date());
            user.setEnabled(true);
            
            User savedUser = authService.saveUser(user);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Registration successful!");
            response.put("userId", savedUser.getId());
            response.put("username", savedUser.getUsername());
            response.put("role", savedUser.getRole());
            response.put("status", "success");
            
            System.out.println("Registration successful for: " + savedUser.getUsername());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Registration failed: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Registration failed: " + e.getMessage());
            error.put("status", "error");
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            System.out.println("Login attempt for: " + request.getUsername());
            
            // Validate required fields
            if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
                throw new RuntimeException("Username is required");
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                throw new RuntimeException("Password is required");
            }
            
            User user = authService.authenticate(request.getUsername(), request.getPassword());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login successful");
            response.put("userId", user.getId());
            response.put("username", user.getUsername());
            response.put("role", user.getRole());
            response.put("studentId", user.getStudentId());
            response.put("status", "success");
            
            System.out.println("Login successful for: " + user.getUsername());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Login failed for " + request.getUsername() + ": " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Login failed: " + e.getMessage());
            error.put("status", "error");
            return ResponseEntity.status(401).body(error);
        }
    }
    
    @GetMapping("/test")
    public ResponseEntity<?> test() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Auth endpoint is working");
        response.put("status", "up");
        return ResponseEntity.ok(response);
    }
    
    @Data
    static class RegistrationRequest {
        private String name;
        private String email;
        private String username;
        private String password;
        private String role;
        private String studentId;
    }
    
    @Data
    static class LoginRequest {
        private String username;
        private String password;
    }
}