package com.pandad.match_me.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.pandad.match_me.models.User;
import com.pandad.match_me.services.RecommendationService;

@RestController
public class RecommendationController {
    
    @Autowired
    private RecommendationService recoService;

    private Long getAuthenticatedUserId(Authentication auth) { 
        Object principal = auth.getPrincipal();
        User authenticatedUser = (User) principal;

        if (auth == null || !auth.isAuthenticated() && !(principal instanceof User)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        return authenticatedUser.getId();
    }

    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);

        List<Long> recommended = recoService.findMatchesForUser(userId);

        return ResponseEntity.ok(recommended);
    }
}