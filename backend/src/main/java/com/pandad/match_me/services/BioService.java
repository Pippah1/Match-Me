package com.pandad.match_me.services;

import java.util.Optional;

import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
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

        Point countyPoint = requestBio.getCounty().getPoint();
        bio.setLocation(countyPoint);

        bioRepo.save(bio);
        return true;
    }

    public BioResponseDTO getBioByUserId(Long userId) {
        Bio bio = bioRepo.findByUserId(userId)
        .orElseThrow(() -> new NoBioFoundException("Bio not found"));

        return new BioResponseDTO(bio.getGender(), bio.getAge(), bio.getLanguages(), bio.getInterests(), bio.getCounty());
    }

    public boolean updateBioForUser(Long userId, BioRequestDTO requestBio) {
        Optional<Bio> bioOpt = bioRepo.findByUserId(userId);
        if (bioOpt.isEmpty()) {
            return false;
        }
    
        Bio bio = bioOpt.get();
    
        if (requestBio.getAge() != null) {
            bio.setAge(requestBio.getAge());
        }
        if (requestBio.getGender() != null) {
            bio.setGender(requestBio.getGender());
        }
        if (requestBio.getLanguages() != null && !requestBio.getLanguages().isEmpty()) {
            bio.setLanguages(requestBio.getLanguages());
        }
        if (requestBio.getInterests() != null && !requestBio.getInterests().isEmpty()) {
            bio.setInterests(requestBio.getInterests());
        }
        if (requestBio.getCounty() != null) {
            bio.setCounty(requestBio.getCounty());
        }
    
        bioRepo.save(bio);
        return true;
    }
}