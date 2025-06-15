package com.pandad.match_me.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.models.Bio;
import com.pandad.match_me.services.BioService;

import jakarta.validation.Valid;

@RestController
public class BioController {
    
    @Autowired
    private BioService bioService;

    @PostMapping("/users/{id}/bio")
    public ResponseEntity<?> createBio(@RequestParam Long id, @RequestBody @Valid Bio bio) {
        
    }

}
