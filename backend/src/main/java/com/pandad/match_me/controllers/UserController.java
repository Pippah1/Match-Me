package com.pandad.match_me.controllers;

import java.util.Map;
import java.util.Optional;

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

import com.pandad.match_me.dto.requests.UserRequestDTO;
import com.pandad.match_me.dto.responses.UserResponseDTO;
import com.pandad.match_me.models.Profile;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.ProfileRepository;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.ProfileAccessService;
import com.pandad.match_me.services.UserService;
import com.pandad.match_me.utils.SecurityUtils;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private ProfileAccessService accessService;

    @Autowired
    private ProfileRepository profileRepository;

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
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Invalid credentials");
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(Authentication auth) {
        try {
            Long userId = SecurityUtils.getAuthenticatedUserId(auth);
            userService.logout(userId);
            return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error during logout");
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getProfile(@PathVariable("id") Long id, Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        boolean access = accessService.canAccessProfile(userId, id);
        


        if (access) {
            Optional<User> targetUserOpt = userRepo.findById(id);
            Optional<Profile> targetProfileOpt = profileRepository.findByUserId(id);
            if (targetUserOpt.isPresent()) {
            User targetUser = targetUserOpt.get();
            Profile targetProfile = targetProfileOpt.get();
                System.out.println("Returning profile data for user " + id);
                return ResponseEntity.ok(Map.of(
                    "username", targetUser.getUsername(),
                    "profilePic", targetProfile.getProfilePictureUrl(),
                    "id" , targetUser.getId()
                ));
            } else {
                System.out.println("Target user " + id + " not found in database");
            }
            return ResponseEntity.ok(Map.of());
        } else {
            System.out.println("Access denied for user " + userId + " to profile " + id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found or access denied");
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        User user = userRepo.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Profile not found"));

        return ResponseEntity.ok(Map.of("username", user.getUsername(), "profilePic" , profile.getProfilePictureUrl(), "email", user.getEmail(), "id", user.getId()));
    }
}
