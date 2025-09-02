package com.pandad.match_me.graphql.subscriptions;

import java.time.Duration;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.SubscriptionMapping;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import com.pandad.match_me.graphql.dto.UserDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.ConnectionsService;
import com.pandad.match_me.services.RecommendationService;
import com.pandad.match_me.utils.SecurityUtils;

import reactor.core.publisher.Flux;

@Controller
public class RecommendationSubscription {
    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConnectionsService connectionsService;

    @SubscriptionMapping
    public Flux<List<UserDTO>> recommendations(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        return Flux.interval(Duration.ofSeconds(10))
                .map(tick -> {
                    List<Long> recommendedIds = recommendationService.findMatchesForUser(userId);
                    List<User> users = userRepository.findAllById(recommendedIds);
                    return users.stream()
                            .map(UserDTO::new)
                            .toList();
                });
    }

    @SubscriptionMapping
    public Flux<List<UserDTO>> connections(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        return Flux.interval(Duration.ofSeconds(10))
                .map(tick -> {
                    List<Long> connectionIds = connectionsService.getConnections(userId);
                    List<User> users = userRepository.findAllById(connectionIds);
                    return users.stream()
                            .map(UserDTO::new)
                            .toList();
                });
    }
}