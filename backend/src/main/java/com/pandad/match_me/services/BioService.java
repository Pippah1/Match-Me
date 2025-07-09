package com.pandad.match_me.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.dto.BioRequestDTO;
import com.pandad.match_me.dto.BioResponseDTO;
import com.pandad.match_me.exceptions.NoBioFoundException;
import com.pandad.match_me.exceptions.NoUserFoundException;
import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.BioRepository;
import com.pandad.match_me.repositories.UserRepository;

//error handling done

@Service
public class BioService {

    @Autowired
    private BioRepository bioRepo;

    @Autowired
    private UserRepository userRepo;
    
    public boolean createBioForUser(Long id, BioRequestDTO requestBio) {
        User user = userRepo.findById(id)
        .orElseThrow(() -> new NoUserFoundException("User not found"));

        Bio bio = new Bio();
        bio.setUser(user);
        bio.setGender(requestBio.getGender());
        bio.setAge(requestBio.getAge());
        bio.setLanguages(requestBio.getLanguages());
        bio.setInterests(requestBio.getInterests());
        bio.setCounty(requestBio.getCounty());

        bioRepo.save(bio);
        return true;
    }

    public BioResponseDTO getBioByUserId(Long userId) {
        Bio bio = bioRepo.findByUserId(userId)
        .orElseThrow(() -> new NoBioFoundException("Bio not found"));

        return new BioResponseDTO(bio.getGender(), bio.getAge(), bio.getLanguages(), bio.getInterests(), bio.getCounty());
    }
}