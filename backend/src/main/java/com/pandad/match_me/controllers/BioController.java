package com.pandad.match_me.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.entity.Bio;
import com.pandad.match_me.service.BioService;

@RestController
@RequestMapping
public class BioController {
    private final BioService bioService;

    public BioController(BioService bioService) {
        this.bioService = bioService;
    }

    @GetMapping("/users/{id}/bio")
    public ResponseEntity<Bio> getBio(@PathVariable Long id) {
        Bio bio = bioService.getBioByUserId(id);
        return ResponseEntity.ok(bio);
    }

    @PutMapping("/users/{id}/bio")
    public ResponseEntity<Bio> updateBio(@PathVariable Long userId, @RequestBody Bio bioData) {
        Bio updated = bioService.updateBio(userId, bioData);
        return ResponseEntity.ok(updated);
    }
}
