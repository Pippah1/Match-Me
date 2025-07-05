package com.pandad.match_me.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.pandad.match_me.dto.UserResponseDTO;
import com.pandad.match_me.dto.UserRequestDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.UserService;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<?> createUser(@RequestBody @Valid UserRequestDTO userDTO) {
        User savedUser = userService.createUser(userDTO);

        UserResponseDTO responseDTO = new UserResponseDTO(savedUser.getId(), savedUser.getUsername());

        return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @Valid UserRequestDTO loginDTO) {
        try {
            String token = userService.loginAndGenerateToken(loginDTO.getEmail(), loginDTO.getPassword());

            return ResponseEntity.ok(Map.of("token", token));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }
    }

    @PostMapping("/profile")
    public ResponseEntity<?> setProfile(@RequestBody @Valid ProfileRequestDTO profileDTO, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        User authenticatedUser = (User) principal;
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getProfile(@PathVariable("id") Long id, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        User authenticatedUser = (User) principal;

        if (!authenticatedUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Not found");
        }
        
        return ResponseEntity.ok(Map.of("username", authenticatedUser.getUsername(), "userId" , authenticatedUser.getId()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        User user = (User) auth.getPrincipal();
        return ResponseEntity.ok(Map.of("username", user.getUsername(), "userId" , user.getId()));
    }

    //THIS CONTROLLER ONLY FOR TESTING
    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return ResponseEntity.ok().body(users);
    }
}