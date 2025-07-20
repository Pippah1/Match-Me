package com.pandad.match_me.controllers;

import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;

import com.pandad.match_me.dto.UserResponseDTO;
import com.pandad.match_me.dto.ProfileDTO;
import com.pandad.match_me.dto.UserRequestDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.ProfileAccessService;
import com.pandad.match_me.services.UserService;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private ProfileAccessService accessService;

    private Long getAuthenticatedUserId(Authentication auth) { 
        Object principal = auth.getPrincipal();
        User authenticatedUser = (User) principal;

        if (auth == null || !auth.isAuthenticated() && !(principal instanceof User)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        return authenticatedUser.getId();
    }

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
            Long userId = getAuthenticatedUserId(auth);
            userService.logout(userId);
            return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error during logout");
        }
    }

    @PostMapping("/profile")
    public ResponseEntity<?> setProfile(@RequestBody @Valid ProfileDTO profileDTO, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        boolean createdProfile = userService.createAboutMe(userId, profileDTO);

        if (createdProfile) {
            return ResponseEntity.status(HttpStatus.CREATED).body("Profile created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.CREATED).body("Failed to create profile");
        }
    }

    @GetMapping("/me/profile")
    public ResponseEntity<?> getProfile(Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        Optional<User> targetUserOpt = userRepo.findById(userId);
        if (targetUserOpt.isPresent()) {
        User targetUser = targetUserOpt.get();
            return ResponseEntity.ok(Map.of(
                "aboutMe", targetUser.getAboutMe(),
                "id" , targetUser.getId()
            ));
        }
        return ResponseEntity.ok(Map.of());
    }

    @GetMapping("/users/{id}/profile")
    public ResponseEntity<?> getAboutMe(@PathVariable("id") Long id, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        boolean access = accessService.canAccessProfile(userId, id);
        if (access) {
            Optional<User> targetUserOpt = userRepo.findById(id);
            if (targetUserOpt.isPresent()) {
            User targetUser = targetUserOpt.get();
                return ResponseEntity.ok(Map.of(
                    "aboutMe", targetUser.getAboutMe(),
                    "id" , targetUser.getId()
                ));
            }
            return ResponseEntity.ok(Map.of());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }
    }

    @PatchMapping("/profile-picture")
    public ResponseEntity<?> setProfilePicture(@RequestParam MultipartFile file, Authentication auth) {

        Long userId = getAuthenticatedUserId(auth);

        try {
            String fileUrl = userService.uploadProfilePicture(userId, file);
            return ResponseEntity.ok(fileUrl);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Could not save file: " + e.getMessage());
        }
    }

    @DeleteMapping("/profile-picture")
    public ResponseEntity<?> deleteProfilePicture(Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);
    
        try {
            userService.deleteProfilePicture(userId);
            return ResponseEntity.ok("Profile picture deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Could not delete profile picture: " + e.getMessage());
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getProfile(@PathVariable("id") Long id, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        System.out.println("User " + userId + " trying to access profile of user " + id);

        boolean access = accessService.canAccessProfile(userId, id);
        System.out.println("Access granted: " + access);

        if (access) {
            Optional<User> targetUserOpt = userRepo.findById(id);
            if (targetUserOpt.isPresent()) {
            User targetUser = targetUserOpt.get();
                System.out.println("Returning profile data for user " + id);
                return ResponseEntity.ok(Map.of(
                    "username", targetUser.getUsername(),
                    "profilePic", targetUser.getProfilePictureUrl(),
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
        Long userId = getAuthenticatedUserId(auth);

        User user = userRepo.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(Map.of("username", user.getUsername(), "profilePic" , user.getProfilePictureUrl(), "email", user.getEmail(), "id", user.getId()));
    }
}
