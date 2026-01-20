package com.example.studentanalytics.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")   // 🔥 THIS IS CRITICAL
public class User {

    @Id
    private String id;

    private String username;   // MUST be "username"
    private String password;
    private String role;
}
