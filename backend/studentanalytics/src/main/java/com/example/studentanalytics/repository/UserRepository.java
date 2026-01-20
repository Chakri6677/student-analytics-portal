package com.example.studentanalytics.repository;

import com.example.studentanalytics.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findByStudentId(String studentId);
    Optional<User> findByUsernameOrEmail(String username, String email);
    
    // Simple existence check
    default boolean existsByUsername(String username) {
        return findByUsername(username).isPresent();
    }
    
    default boolean existsByEmail(String email) {
        return findByEmail(email).isPresent();
    }
    
    default boolean existsByStudentId(String studentId) {
        return findByStudentId(studentId).isPresent();
    }
}