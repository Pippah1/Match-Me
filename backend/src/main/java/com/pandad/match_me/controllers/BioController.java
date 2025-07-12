package com.pandad.match_me.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.pandad.match_me.dto.BioRequestDTO;
import com.pandad.match_me.dto.BioResponseDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.BioService;

import jakarta.validation.Valid;

@RestController
public class BioController {
    
    @Autowired
    private BioService bioService;

    private Long getAuthenticatedUserId(Authentication auth) { 
        Object principal = auth.getPrincipal();
        User authenticatedUser = (User) principal;

        if (auth == null || !auth.isAuthenticated() && !(principal instanceof User)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        return authenticatedUser.getId();
    }

    @GetMapping("/users/{id}/bio")
    public ResponseEntity<?> getBio(@PathVariable("id") Long id, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("NOT_FOUND");
        }

        BioResponseDTO bio = bioService.getBioByUserId(id);
        if (bio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Bio not found");
        }
        
        return ResponseEntity.ok(Map.of("bio", bio, "id", id));
    }

    @GetMapping("/me/bio")
    public ResponseEntity<?> getOwnBio(Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);
    
        BioResponseDTO bio = bioService.getBioByUserId(userId);
        return ResponseEntity.ok(Map.of("bio", bio, "id", userId));
    }

    @PostMapping("/bio")
    public ResponseEntity<?> createBioMe(@RequestBody @Valid BioRequestDTO requestBio, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        boolean createdBio = bioService.createBioForUser(userId, requestBio);

        if (createdBio) {
            return ResponseEntity.status(HttpStatus.CREATED).body("User created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to create bio");
        }
    }

    @PatchMapping("/bio")
    public ResponseEntity<?> updateBioMe(@RequestBody BioRequestDTO requestBio, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);
    
        try {
            boolean updated = bioService.updateBioForUser(userId, requestBio);
        
            if (updated) {
                return ResponseEntity.ok("Bio updated successfully");
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Bio not found for user");
            }
        
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to update bio");
        }
    }
}