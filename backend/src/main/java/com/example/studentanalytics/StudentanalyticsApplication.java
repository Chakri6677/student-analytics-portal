package com.example.studentanalytics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class StudentanalyticsApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentanalyticsApplication.class, args);
    }
}
