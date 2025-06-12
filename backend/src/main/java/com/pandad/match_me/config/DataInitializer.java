package com.pandad.match_me.config;

import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Check if admin user exists
        if (userRepository.findByEmail("admin@example.com").isEmpty()) {
            System.out.println("Initializing default admin user...");
            
            // Create admin user
            User adminUser = new User();
            adminUser.setUsername("admin");
            adminUser.setEmail("admin@example.com");
            adminUser.setPassword(passwordEncoder.encode("admin123"));
            adminUser.setProfileImage("default-profile.jpg");
            adminUser.setBio("I am the admin user");
            adminUser.setAge(30);
            adminUser.setLocation("Admin City");
            adminUser.setLatitude(0.0);
            adminUser.setLongitude(0.0);
            adminUser.setInterests(new HashSet<>(Arrays.asList("Admin", "Management", "Coding")));
            adminUser.setFavoriteMusic("Classical");
            adminUser.setFavoriteFood("Pizza");
            adminUser.setHobby("System Administration");
            adminUser.setPersonalityType("INTJ");
            adminUser.setLookingFor("Collaborators");
            adminUser.setRelationshipType("Professional");
            adminUser.setProfileCompleted(true);
            adminUser.setPictures(new ArrayList<>(Arrays.asList("admin-pic1.jpg")));
            
            userRepository.save(adminUser);
            
            System.out.println("Admin user created successfully!");
        }
        
        // Check if test user exists
        if (userRepository.findByEmail("user@example.com").isEmpty()) {
            System.out.println("Initializing default test user...");
            
            // Create test user
            User testUser = new User();
            testUser.setUsername("testuser");
            testUser.setEmail("user@example.com");
            testUser.setPassword(passwordEncoder.encode("password123"));
            testUser.setProfileImage("default-profile.jpg");
            testUser.setBio("I am a test user");
            testUser.setAge(25);
            testUser.setLocation("Test City");
            testUser.setLatitude(34.0522);
            testUser.setLongitude(-118.2437);
            testUser.setInterests(new HashSet<>(Arrays.asList("Reading", "Gaming", "Traveling")));
            testUser.setFavoriteMusic("Rock");
            testUser.setFavoriteFood("Sushi");
            testUser.setHobby("Playing guitar");
            testUser.setPersonalityType("ENFP");
            testUser.setLookingFor("Friends");
            testUser.setRelationshipType("Friendship");
            testUser.setProfileCompleted(true);
            testUser.setPictures(new ArrayList<>(Arrays.asList("user-pic1.jpg", "user-pic2.jpg")));
            
            userRepository.save(testUser);
            
            System.out.println("Test user created successfully!");
        }
    }
}
