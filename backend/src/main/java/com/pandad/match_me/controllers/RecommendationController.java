package com.pandad.match_me.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.RecommendationService;

@RestController
public class RecommendationController {
    
    @Autowired
    private RecommendationService recoService;

    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        User authenticatedUser = (User) principal;

        List<Bio> recommended = recoService.findMatchesForUser(authenticatedUser.getId());

        return ResponseEntity.ok(recommended);
    }
}