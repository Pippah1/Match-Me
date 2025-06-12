package com.pandad.match_me.controllers;

import com.pandad.match_me.dto.IdDTO;
import com.pandad.match_me.dto.UserMatchDTO;
import com.pandad.match_me.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationsController {

    private final RecommendationService recommendationService;

    @Autowired
    public RecommendationsController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }    @GetMapping
    public ResponseEntity<List<IdDTO>> getRecommendations(@AuthenticationPrincipal Long userId) {
        if (userId == null) {
            // If not authenticated, return public sample recommendations
            return ResponseEntity.ok(recommendationService.getSampleRecommendations());
        }
        return ResponseEntity.ok(recommendationService.getRecommendations(userId));
    }
    
    /**
     * Endpoint to get enriched recommendations with match scores and compatibility details
     * 
     * @param userId The authenticated user's ID
     * @return List of matches with detailed compatibility information
     */
    @GetMapping("/detailed")
    public ResponseEntity<List<UserMatchDTO>> getDetailedRecommendations(@AuthenticationPrincipal Long userId) {
        return ResponseEntity.ok(recommendationService.getEnrichedRecommendations(userId));
    }
    
    /**
     * Endpoint to dismiss a recommendation so it won't appear in future recommendations
     * 
     * @param userId The authenticated user's ID
     * @param recommendationId The ID of the recommendation to dismiss
     * @return Success response
     */
    @PostMapping("/dismiss/{recommendationId}")
    public ResponseEntity<Void> dismissRecommendation(
            @AuthenticationPrincipal Long userId,
            @PathVariable Long recommendationId) {
        recommendationService.dismissRecommendation(userId, recommendationId);
        return ResponseEntity.ok().build();
    }
}
