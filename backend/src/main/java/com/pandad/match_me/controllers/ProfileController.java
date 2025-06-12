package com.pandad.match_me.controllers;

import com.pandad.match_me.dto.ImageDeleteRequest;
import com.pandad.match_me.dto.ImageUploadResponse;
import com.pandad.match_me.dto.ProfileDTO;
import com.pandad.match_me.dto.ProfileUpdateRequest;
import com.pandad.match_me.service.ImageService;
import com.pandad.match_me.service.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final ProfileService profileService;
    private final ImageService imageService;

    @Autowired
    public ProfileController(ProfileService profileService, ImageService imageService) {
        this.profileService = profileService;
        this.imageService = imageService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<ProfileDTO>> getAllProfiles() {
        return ResponseEntity.ok(profileService.getAllProfiles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProfileDTO> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(profileService.getProfile(id));
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileDTO> getMyProfile(@AuthenticationPrincipal Long userId) {
        return ResponseEntity.ok(profileService.getProfile(userId));
    }

    @PutMapping("/me")
    public ResponseEntity<ProfileDTO> updateProfile(
            @AuthenticationPrincipal Long userId,
            @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(profileService.updateProfile(userId, request));
    }
    
    @PostMapping(value = "/me/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImageUploadResponse> uploadImage(
            @AuthenticationPrincipal Long userId,
            @RequestParam("image") MultipartFile image) throws IOException {
        return ResponseEntity.ok(imageService.uploadImage(userId, image));
    }
    
    @DeleteMapping("/me/images")
    public ResponseEntity<Void> deleteImage(
            @AuthenticationPrincipal Long userId,
            @RequestBody ImageDeleteRequest request) {
        imageService.deleteImage(userId, request.getImageUrl());
        return ResponseEntity.noContent().build();
    }
}