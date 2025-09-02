package com.pandad.match_me.graphql.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import com.pandad.match_me.graphql.dto.BioDTO;
import com.pandad.match_me.graphql.services.BioGraphQLService;
import com.pandad.match_me.utils.SecurityUtils;

@Controller
public class BioGraphQLController {

    @Autowired
    private BioGraphQLService bioGraphQLService;

    @QueryMapping
    public BioDTO bio(@Argument Long id) {
        return bioGraphQLService.getBioById(id);
    }

    @QueryMapping
    public BioDTO myBio(Authentication auth) {
        Long userId = SecurityUtils.getAuthenticatedUserId(auth);
        return bioGraphQLService.getBioById(userId);
    }  
}