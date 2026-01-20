package com.example.studentanalytics.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@Configuration
@EnableMongoAuditing
@EnableMongoRepositories(basePackages = "com.example.studentanalytics.repository")
public class MongoConfig {
    // This is the ONLY place @EnableMongoAuditing should be
}