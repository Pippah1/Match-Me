package com.pandad.match_me.graphql.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.stereotype.Service;

import com.pandad.match_me.graphql.dto.ProfileDTO;
import com.pandad.match_me.graphql.dto.UserDTO;
import com.pandad.match_me.models.Profile;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.ProfileRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class ProfileGraphQLService {
    @Autowired
    private ProfileRepository profileRepository;

    @Autowired UserRepository userRepository;
    
    public ProfileDTO getProfileById(@Argument Long id) {
        Profile profile = profileRepository.findByUserId(id)
            .orElseThrow(() -> new RuntimeException("Profile not found"));

        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));

        UserDTO userDto = new UserDTO(user);

        ProfileDTO profileDto = new ProfileDTO(profile, userDto);

        return profileDto;
    }
}