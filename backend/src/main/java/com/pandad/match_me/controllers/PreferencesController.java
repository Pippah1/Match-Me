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
import org.springframework.web.server.ResponseStatusException;

import com.pandad.match_me.dto.PreferencesRequestDTO;
import com.pandad.match_me.dto.PreferencesResponseDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.PreferencesService;

import jakarta.validation.Valid;

@RestController
public class PreferencesController {
    @Autowired
    private PreferencesService prefService;

    private Long getAuthenticatedUserId(Authentication auth) { 
        Object principal = auth.getPrincipal();
        User authenticatedUser = (User) principal;

        if (auth == null || !auth.isAuthenticated() && !(principal instanceof User)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        return authenticatedUser.getId();
    }

    @GetMapping("/users/{id}/preferences")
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

        PreferencesResponseDTO preferences = prefService.getPreferencesByUserId(id);

        if (preferences == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Preferences not found");
        }
        
        return ResponseEntity.ok(preferences);
    }

    @GetMapping("/me/preferences")
    public ResponseEntity<?> getOwnBio(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
    
        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }
    
        User user = (User) principal;

        PreferencesResponseDTO preferences = prefService.getPreferencesByUserId(user.getId());

        return ResponseEntity.ok(preferences);
    }

    @PostMapping("/me/preferences")
    public ResponseEntity<?> createPreferences(@RequestBody @Valid PreferencesRequestDTO prefRequest, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        boolean createdPrefs = prefService.createPreferencesForUser(userId, prefRequest);

        if (createdPrefs) {
            return ResponseEntity.status(HttpStatus.CREATED).body("User preferences created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to create user preferences");
        }
    }
}