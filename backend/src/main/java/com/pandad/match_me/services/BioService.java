package com.pandad.match_me.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.dto.BioRequestDTO;
import com.pandad.match_me.dto.BioResponseDTO;
import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.BioRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class BioService {

    @Autowired
    private BioRepository bioRepo;

    @Autowired
    private UserRepository userRepo;
    
    public BioResponseDTO createBioForUser(Long id, BioRequestDTO requestBio) {
        User user = userRepo.findById(id)
        .orElseThrow(() -> new RuntimeException("User not found"));

        Bio bio = new Bio();
        bio.setUser(user);
        bio.setGender(requestBio.getGender());
        bio.setAge(requestBio.getAge());

        bioRepo.save(bio);
        return new BioResponseDTO(requestBio.getGender(), requestBio.getAge());
    }

    public BioResponseDTO getBioByUserId(Long userId) {
        Bio bio = bioRepo.findByUserId(userId)
        .orElseThrow(() -> new RuntimeException("Bio not found"));

        return new BioResponseDTO(bio.getGender(), bio.getAge());
    }
}

//SEND DTO NOT ENTIRE THING