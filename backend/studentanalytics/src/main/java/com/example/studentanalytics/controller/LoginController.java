package com.example.studentanalytics.controller;

import com.example.studentanalytics.model.User;
import com.example.studentanalytics.security.JwtUtil;
import com.example.studentanalytics.service.AuthService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class LoginController {
    
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final AuthService authService;
    
    @PostMapping("/authenticate")
    public ResponseEntity<?> createAuthenticationToken(@RequestBody AuthenticationRequest request) {
        try {
            System.out.println("Authentication attempt for: " + request.getUsername());
            
            // Validate required fields
            if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
                throw new RuntimeException("Username is required");
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                throw new RuntimeException("Password is required");
            }
            
            // Authenticate user
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
            
            // Get user details
            User user = (User) authentication.getPrincipal();
            
            // Generate JWT token
            String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
            
            // Prepare response
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("username", user.getUsername());
            response.put("role", user.getRole());
            response.put("name", user.getName());
            response.put("studentId", user.getStudentId());
            response.put("message", "Login successful");
            response.put("status", "success");
            
            System.out.println("Authentication successful for: " + user.getUsername());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Authentication failed: " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Authentication failed: Invalid username or password");
            error.put("status", "error");
            return ResponseEntity.status(401).body(error);
        }
    }
    
    @Data
    static class AuthenticationRequest {
        private String username;
        private String password;
    }
}