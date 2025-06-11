package com.pandad.match_me.service;

import org.springframework.stereotype.Service;

import com.pandad.match_me.entity.Bio;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.BioRepository;
import com.pandad.match_me.repository.UserRepository;

@Service
public class BioService {

    private final BioRepository bioRepository;
    private final UserRepository userRepository;

    public BioService(BioRepository bioRepository, UserRepository userRepository) {
        this.bioRepository = bioRepository;
        this.userRepository = userRepository;
    }

    public Bio getBioByUserId(Long userId) {
        return bioRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Bio not found for user id: " + userId));
    }

    public Bio updateBio(Long userId, Bio bioData) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Bio bio = bioRepository.findByUserId(userId).orElse(new Bio());
        bio.setUser(user);
        bio.setAge(bioData.getAge());
        bio.setGender(bioData.getGender());
        bio.setInterests(bioData.getInterests());
        bio.setLocation(bioData.getLocation());
        bio.setSearchRadius(bioData.getSearchRadius());
        // Add more fields as needed

        return bioRepository.save(bio);
    }
}
