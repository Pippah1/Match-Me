package com.pandad.match_me.graphql.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.stereotype.Service;

import com.pandad.match_me.graphql.dto.BioDTO;
import com.pandad.match_me.graphql.dto.UserDTO;
import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.BioRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class BioGraphQLService {

    @Autowired
    private BioRepository bioRepository;

    @Autowired UserRepository userRepository;
    
    public BioDTO getBioById(@Argument Long id) {
        Bio bio = bioRepository.findByUserId(id)
            .orElseThrow(() -> new RuntimeException("Bio not found"));

        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));

        UserDTO userDto = new UserDTO(user);

        BioDTO bioDto = new BioDTO(bio, userDto);

        return bioDto;
    }
}