package com.example.studentanalytics.controller;

import com.example.studentanalytics.dto.LoginDTO;
import com.example.studentanalytics.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO loginDTO) {
        return ResponseEntity.ok(
                authService.login(
                        loginDTO.getUsername(),
                        loginDTO.getPassword()
                )
        );
    }
}
