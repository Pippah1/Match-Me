package com.pandad.match_me.graphql.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import com.pandad.match_me.graphql.dto.ProfileDTO;
import com.pandad.match_me.graphql.services.ProfileGraphQLService;
import com.pandad.match_me.utils.SecurityUtils;

@Controller
public class ProfileGraphQLController {
    
    @Autowired
    ProfileGraphQLService profileGraphQLService;

    @QueryMapping
    public ProfileDTO profile(@Argument Long id) {
        return profileGraphQLService.getProfileById(id);
    }

    @QueryMapping
    public ProfileDTO myProfile(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);
        return profileGraphQLService.getProfileById(userId);
    }
}