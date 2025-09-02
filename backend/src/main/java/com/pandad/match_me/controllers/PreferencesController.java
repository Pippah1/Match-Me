package com.pandad.match_me.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.dto.requests.PreferencesRequestDTO;
import com.pandad.match_me.dto.responses.PreferencesResponseDTO;
import com.pandad.match_me.services.PreferencesService;
import com.pandad.match_me.utils.SecurityUtils;

import jakarta.validation.Valid;

@RestController
public class PreferencesController {
    @Autowired
    private PreferencesService prefService;

    @GetMapping("/me/preferences")
    public ResponseEntity<?> getOwnBio(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        PreferencesResponseDTO preferences = prefService.getPreferencesByUserId(userId);

        return ResponseEntity.ok(Map.of("preferences", preferences, "id", userId));
    }

    @PostMapping("/preferences")
    public ResponseEntity<?> createPreferences(@RequestBody @Valid PreferencesRequestDTO prefRequest, Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        boolean createdPrefs = prefService.createPreferencesForUser(userId, prefRequest);

        if (createdPrefs) {
            return ResponseEntity.status(HttpStatus.CREATED).body("User preferences created successfully");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to create user preferences");
        }
    }
}
