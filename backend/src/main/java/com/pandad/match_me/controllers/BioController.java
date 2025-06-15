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

        BioResponseDTO createdBio = bioService.createBioForUser(id, requestBio);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdBio);
    }

    @GetMapping("/users/{id}/bio")
    public ResponseEntity<?> getBio(@PathVariable("id") Long id, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        BioResponseDTO bio = bioService.getBioByUserId(id);
        if (bio == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Bio not found");
        }
        
        return ResponseEntity.ok(bio);
    }
}