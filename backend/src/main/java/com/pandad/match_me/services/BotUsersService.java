package com.pandad.match_me.services;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.github.javafaker.Faker;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class BotUsersService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final Faker faker = new Faker();

    public boolean createBotUsers(Integer count) {
        try {
            for (int i = 0; i < count; i++) {
                User bot = new User();
                bot.setUsername(faker.name().username());
                bot.setEmail(faker.internet().emailAddress());
                bot.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
                userRepository.save(bot);
            }

            return true;
        } catch (Exception e) {
            System.err.println("Error creating bot users: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}