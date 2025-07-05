package com.pandad.match_me.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProfileAccessService {
    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private ConnectionsService connectionService;

    public boolean canAccessProfile(Long requestingUserId, Long targetUserId) {
        if (requestingUserId.equals(targetUserId)) {
            return true;
        }

        // Check if target user is in recommendations
        boolean isRecommended = recommendationService
                .getRecommendationsForUser(requestingUserId)
                .contains(targetUserId);

        // Check if there is a pending connection request
        boolean hasRequest = connectionService
                .hasConnectionRequestBetween(requestingUserId, targetUserId);

        // Check if they are connected friends
        boolean isConnected = connectionService
                .areConnected(requestingUserId, targetUserId);

        return isRecommended || hasRequest || isConnected;
    }
}