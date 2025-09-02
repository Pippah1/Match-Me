package com.pandad.match_me.controllers;

import java.util.Map;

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

import com.pandad.match_me.dto.requests.ProfileRequestDTO;
import com.pandad.match_me.dto.responses.ProfileResponseDTO;
import com.pandad.match_me.services.ProfileService;
import com.pandad.match_me.utils.SecurityUtils;

import jakarta.validation.Valid;

@RestController
public class ProfileController {
    @Autowired
    private ProfileService profileService;

    @PostMapping("/profile")
    public ResponseEntity<?> setProfile(@RequestBody @Valid ProfileRequestDTO profileDTO, Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        boolean createdProfile = profileService.createAboutMe(userId, profileDTO);

        if (createdProfile) {
            return ResponseEntity.status(HttpStatus.CREATED).body("Profile created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.CREATED).body("Failed to create profile");
        }
    }

    @GetMapping("/me/profile")
    public ResponseEntity<?> getProfile(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        ProfileResponseDTO profile = profileService.getProfileByUserId(userId);

        return ResponseEntity.ok(Map.of("profile", profile, "id", userId));
    }

    @GetMapping("/users/{id}/profile")
    public ResponseEntity<?> getAboutMe(@PathVariable("id") Long id, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("NOT_FOUND");
        }

        ProfileResponseDTO profile = profileService.getProfileByUserId(id);
        if (profile == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Profile not found");
        }

        return ResponseEntity.ok(Map.of("profile", profile, "id", id));
    }

    @PatchMapping("/profile-picture")
    public ResponseEntity<?> setProfilePicture(@RequestParam MultipartFile file, Authentication auth) {

        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        try {
            String fileUrl = profileService.uploadProfilePicture(userId, file);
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
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);
    
        try {
            profileService.deleteProfilePicture(userId);
            return ResponseEntity.ok("Profile picture deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Could not delete profile picture: " + e.getMessage());
        }
    }
}