package com.pandad.match_me.services;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.github.javafaker.Faker;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class BotUsersService {

    @Autowired
    private UserRepository userRepository;

    private final Faker faker = new Faker();

    public User createBotUsers() {

        User bot = new User();
        bot.setUsername(faker.name().username());
        bot.setEmail(faker.internet().emailAddress());
        bot.setPassword(UUID.randomUUID().toString());

        return userRepository.save(bot);
    }
}
