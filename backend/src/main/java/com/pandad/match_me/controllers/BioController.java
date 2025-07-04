package com.pandad.match_me.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.dto.BioRequestDTO;
import com.pandad.match_me.dto.BioResponseDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.BioService;

import jakarta.validation.Valid;

@RestController
public class BioController {
    
    @Autowired
    private BioService bioService;

    @PostMapping("/users/{id}/bio")
    public ResponseEntity<?> createBio(
        @PathVariable("id") Long id,
        @RequestBody @Valid BioRequestDTO requestBio,
        Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        boolean createdBio = bioService.createBioForUser(id, requestBio);

        if (createdBio) {
            return ResponseEntity.status(HttpStatus.CREATED).body("User created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to create bio");
        }
    }

    @GetMapping("/users/{id}/bio")
    public ResponseEntity<?> getBio(@PathVariable("id") Long id, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        User authenticatedUser = (User) principal;

        if (!authenticatedUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        BioResponseDTO bio = bioService.getBioByUserId(id);
        if (bio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Bio not found");
        }
        
        return ResponseEntity.ok(bio);
    }

    @GetMapping("/me/bio")
    public ResponseEntity<?> getOwnBio(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
    
        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }
    
        User user = (User) principal;
    
        BioResponseDTO bio = bioService.getBioByUserId(user.getId());
        return ResponseEntity.ok(bio);
    }

    @PostMapping("/me/bio")
    public ResponseEntity<?> createBioMe(@RequestBody @Valid BioRequestDTO requestBio, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        User user = (User) principal;

        boolean createdBio = bioService.createBioForUser(user.getId(), requestBio);

        if (createdBio) {
            return ResponseEntity.status(HttpStatus.CREATED).body("User created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to create bio");
        }
    }
}