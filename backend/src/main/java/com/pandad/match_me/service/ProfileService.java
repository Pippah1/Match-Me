package com.pandad.match_me.service;

import com.pandad.match_me.dto.ProfileDTO;
import com.pandad.match_me.dto.ProfileUpdateRequest;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProfileService {
    private final UserRepository userRepository;

    @Autowired
    public ProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<ProfileDTO> getAllProfiles() {
        return userRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ProfileDTO getProfile(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        return toDTO(user);
    }

    public ProfileDTO updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setBio(request.getBio());
        user.setAge(request.getAge());
        user.setLocation(request.getLocation());
        user.setPictures(request.getPictures());
        User saved = userRepository.save(user);
        return toDTO(saved);
    }

    private ProfileDTO toDTO(User user) {
        return new ProfileDTO(
                user.getId(),
                user.getUsername(),
                user.getBio(),
                user.getAge(),
                user.getLocation(),
                user.getPictures()
        );
    }
}