package com.pandad.match_me.graphql.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import com.pandad.match_me.graphql.dto.UserDTO;
import com.pandad.match_me.graphql.services.UserGraphQLService;
import com.pandad.match_me.services.ConnectionsService;
import com.pandad.match_me.services.RecommendationService;
import com.pandad.match_me.utils.SecurityUtils;

@Controller
public class UserGraphQLController {
    @Autowired
    private UserGraphQLService userGraphQLService;

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    ConnectionsService connectionsService;

    @QueryMapping
    public UserDTO user(@Argument Long id) {
        return userGraphQLService.getUserById(id);
    }

    @QueryMapping
    public UserDTO me(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);
        return userGraphQLService.getUserById(userId);
    }

    @QueryMapping
    public List<UserDTO> recommendations(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        List<Long> recommendedIds = recommendationService.findMatchesForUser(userId);

        return userGraphQLService.getAllRecommendedUsersById(recommendedIds);
    }

    @QueryMapping
    public List<UserDTO> connections(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);

        List<Long> connectionIds = connectionsService.getConnections(userId);

        return userGraphQLService.getAllConnectionsUsersById(connectionIds);
    }
}