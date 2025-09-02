package com.pandad.match_me.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.services.RecommendationService;
import com.pandad.match_me.utils.SecurityUtils;

@RestController
public class RecommendationController {

    @Autowired
    private RecommendationService recoService;

    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        List<Long> recommended = recoService.findMatchesForUser(userId);

        return ResponseEntity.ok(recommended);
    }
}