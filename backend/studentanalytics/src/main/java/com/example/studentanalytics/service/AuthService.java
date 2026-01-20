package com.example.studentanalytics.service;

import com.example.studentanalytics.model.Student;
import com.example.studentanalytics.model.User;
import com.example.studentanalytics.repository.StudentRepository;
import com.example.studentanalytics.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Date;

@Service
public class AuthService implements UserDetailsService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private StudentRepository studentRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        
        System.out.println("Loaded user: " + username + " with role: " + user.getRole());
        return user;
    }
    
    public boolean userExists(String username) {
        return userRepository.findByUsername(username).isPresent();
    }
    
    public boolean userExistsByEmail(String email) {
        return userRepository.findByEmail(email).isPresent();
    }
    
    public User authenticate(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        
        return user;
    }
    
    public User saveUser(User user) {
        // Basic validation
        if (user.getUsername() == null || user.getUsername().isEmpty()) {
            throw new RuntimeException("Username is required");
        }
        
        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            throw new RuntimeException("Password is required");
        }
        
        // Check if studentId already exists for STUDENT role
        if ("STUDENT".equals(user.getRole()) && user.getStudentId() != null) {
            if (userRepository.findByStudentId(user.getStudentId()).isPresent()) {
                throw new RuntimeException("Student ID already exists");
            }
        }
        
        // Save user
        User savedUser = userRepository.save(user);
        
        // Create student if role is STUDENT
        if ("STUDENT".equals(savedUser.getRole())) {
            Student student = new Student();
            student.setStudentId(savedUser.getStudentId());
            student.setName(savedUser.getName());
            student.setEmail(savedUser.getEmail());
            student.setUser(savedUser);
            student.setCreatedAt(new Date());
            student.setUpdatedAt(new Date());
            studentRepository.save(student);
        }
        
        return savedUser;
    }
}