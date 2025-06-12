package com.pandad.match_me.service;

import com.pandad.match_me.dto.AuthRequest;
import com.pandad.match_me.dto.AuthResponse;
import com.pandad.match_me.dto.RegisterRequest;
import com.pandad.match_me.dto.UserDTO;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Autowired
    public AuthService(UserRepository userRepository,
                      PasswordEncoder passwordEncoder,
                      JwtService jwtService,
                      AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }    public AuthResponse register(RegisterRequest request) {
        try {
            // Basic validation
            if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
                throw new RuntimeException("Email is required");
            }
            if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
                throw new RuntimeException("Username is required");
            }
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                throw new RuntimeException("Password is required");
            }
            
            System.out.println("Processing registration for email: " + request.getEmail());
            
            // Check if user already exists
            if (userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new RuntimeException("Email already in use");
            }

            // Create new user with complete initialization
            User user = new User();
            user.setUsername(request.getUsername());
            user.setEmail(request.getEmail());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setProfileImage("default-profile.jpg");
            
            // Initialize other required fields with default values
            user.setBio("");
            user.setAge(null);
            user.setLocation("Unknown");
            user.setLatitude(0.0);
            user.setLongitude(0.0);
            user.setInterests(new HashSet<>());
            user.setFavoriteMusic("");
            user.setFavoriteFood("");
            user.setHobby("");
            user.setPersonalityType("");
            user.setLookingFor("");
            user.setRelationshipType("");
            user.setProfileCompleted(false);
            user.setDismissedRecommendations(new HashSet<>());
            user.setPictures(new ArrayList<>());

            // Save user to database
            User savedUser = userRepository.save(user);
            System.out.println("User created successfully with ID: " + savedUser.getId());

            // Generate JWT token
            String token = jwtService.generateToken(savedUser);

            // Create and return response
            UserDTO userDTO = mapToDTO(savedUser);
            return new AuthResponse(true, token, userDTO);
        } catch (Exception e) {
            System.err.println("Error during registration: " + e.getMessage());
            throw e; // Re-throw to be handled by controller
        }
    }public AuthResponse login(AuthRequest request) {
        try {
            System.out.println("Login attempt with email: " + request.getEmail());
            
            // Check if user exists first
            User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found with email: " + request.getEmail()));
            
            try {
                // Attempt authentication
                authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
                );
            } catch (Exception authEx) {
                System.err.println("Authentication failed: " + authEx.getMessage());
                throw new RuntimeException("Invalid credentials", authEx);
            }
            
            System.out.println("Authentication successful for user: " + request.getEmail());

            // Generate JWT token
            String token = jwtService.generateToken(user);
            System.out.println("JWT token generated for user: " + request.getEmail());

            // Create and return response
            UserDTO userDTO = mapToDTO(user);
            return new AuthResponse(true, token, userDTO);
        } catch (Exception e) {
            System.err.println("Login failed for email: " + request.getEmail());
            System.err.println("Error message: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    public UserDTO getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToDTO(user);
    }

    private UserDTO mapToDTO(User user) {
        return new UserDTO(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getProfileImage()
        );
    }
}
