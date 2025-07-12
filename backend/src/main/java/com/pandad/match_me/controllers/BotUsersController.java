package com.pandad.match_me.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.services.BotUsersService;

@RestController
public class BotUsersController {

    @Autowired
    private BotUsersService botUsersService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/bots/{botCount}")
    public ResponseEntity<?> createBotUsers(@PathVariable("botCount") Integer count) {

        if (count < 1 || count > 200) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Minimum amount of created bots at one time is 1 and maximum is 200");
        }

        boolean savedUsers = botUsersService.createBotUsers(count);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedUsers);
    }
}
