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

        boolean isRecommended = recommendationService
                .findMatchesForUser(requestingUserId)
                .contains(targetUserId);

        boolean hasRequest = connectionService
                .hasConnectionRequestBetween(requestingUserId, targetUserId);

        boolean isConnected = connectionService
                .areConnected(requestingUserId, targetUserId);

        return isRecommended || hasRequest || isConnected;
    }
}
