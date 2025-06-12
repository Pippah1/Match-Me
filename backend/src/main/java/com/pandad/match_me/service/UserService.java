package com.pandad.match_me.service;

import com.pandad.match_me.dto.UserDTO;
import com.pandad.match_me.dto.UserProfileDTO;
import com.pandad.match_me.dto.UserBioDTO;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
public class UserService {
    
    private final UserRepository userRepository;
    
    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return new UserDTO(
                user.getId(), 
                user.getUsername(), 
                user.getEmail(),
                user.getProfileImage()
        );
    }
    
    public UserProfileDTO getUserProfile(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return new UserProfileDTO(
                user.getId(),
                user.getBio() != null ? user.getBio() : "",
                user.getPictures() != null ? user.getPictures() : new ArrayList<>()
        );
    }    public UserBioDTO getUserBio(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String location = (user.getLocation() == null || user.getLocation().trim().isEmpty()) ? 
                "Unknown location" : user.getLocation();
                
        return new UserBioDTO(
                user.getId(),
                user.getAge() != null ? user.getAge() : 0,
                location,
                user.getInterests() != null ? user.getInterests() : null
        );
    }
}
