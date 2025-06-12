package com.pandad.match_me.service;

import com.pandad.match_me.dto.UserDTO;
import com.pandad.match_me.dto.UserProfileDTO;
import com.pandad.match_me.dto.UserBioDTO;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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
                user.getBio(),
                user.getPictures()
        );
    }
    
    public UserBioDTO getUserBio(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return new UserBioDTO(
                user.getId(),
                user.getAge(),
                user.getLocation()
        );
    }
}
