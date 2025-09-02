package com.pandad.match_me.graphql.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.graphql.dto.UserDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class UserGraphQLService {
    @Autowired
    private UserRepository userRepository;


    public UserDTO getUserById(Long id) {

        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));

        UserDTO dto = new UserDTO(user);

        return dto;
    }

    public List<UserDTO> getAllRecommendedUsersById(List<Long> recommendedIds) {
        List<User> recommendedUsers = userRepository.findAllById(recommendedIds);

        return recommendedUsers.stream()
            .map(UserDTO::new)
            .toList();
    }

    public List<UserDTO> getAllConnectionsUsersById(List<Long> connectionIds) {
        List<User> connectionUsers = userRepository.findAllById(connectionIds);

        return connectionUsers.stream()
            .map(UserDTO::new)
            .toList();
    }


}