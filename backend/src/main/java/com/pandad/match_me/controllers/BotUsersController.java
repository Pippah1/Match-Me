package com.pandad.match_me.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.dto.UserResponseDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.BotUsersService;

@RestController
public class BotUsersController {

    @Autowired
    private BotUsersService botUsersService;

    @PostMapping("/bots")
    public ResponseEntity<?> createBotUsers() {
        User savedUser = botUsersService.createBotUsers();

        UserResponseDTO responseDTO = new UserResponseDTO(savedUser.getId(), savedUser.getUsername());

        return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }
}
