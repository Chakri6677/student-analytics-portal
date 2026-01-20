package com.example.studentanalytics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class StudentanalyticsApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudentanalyticsApplication.class, args);
        System.out.println("✅ Student Analytics Portal started successfully!");
        System.out.println("🌐 API Base URL: http://localhost:8080");
        System.out.println("🔐 Swagger UI: http://localhost:8080/swagger-ui.html");
        System.out.println("📊 Actuator Health: http://localhost:8080/actuator/health");
        System.out.println("📚 API Documentation: http://localhost:8080/v3/api-docs");
    }
}