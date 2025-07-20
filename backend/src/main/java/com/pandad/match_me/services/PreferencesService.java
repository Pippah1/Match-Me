package com.pandad.match_me.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.dto.PreferencesRequestDTO;
import com.pandad.match_me.dto.PreferencesResponseDTO;
import com.pandad.match_me.exceptions.NoPreferencesFoundException;
import com.pandad.match_me.exceptions.NoUserFoundException;
import com.pandad.match_me.models.Preferences;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.PreferencesRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class PreferencesService {
    @Autowired
    private PreferencesRepository prefRepo;

    @Autowired
    private UserRepository userRepo;
    
    public boolean createPreferencesForUser(Long id, PreferencesRequestDTO preferences) {
        User user = userRepo.findById(id)
        .orElseThrow(() -> new NoUserFoundException("User not found"));

        Preferences prefs = prefRepo.findByUserId(id)
        .orElse(new Preferences());
        
        prefs.setUser(user);
        prefs.setPreferredGender(preferences.getPreferredGender());
        prefs.setLowestAge(preferences.getLowestAge());
        prefs.setHighestAge(preferences.getHighestAge());
        prefs.setPreferredLanguages(preferences.getPreferredLanguages());
        prefs.setPreferredInterests(preferences.getPreferredInterests());
        prefs.setPreferredDistanceKm(preferences.getPreferredDistanceKm());

        prefRepo.save(prefs);
        return true;
    }

    public PreferencesResponseDTO getPreferencesByUserId(Long userId) {
        Preferences prefs = prefRepo.findByUserId(userId)
        .orElseThrow(() -> new NoPreferencesFoundException("Preferences not found"));

        return new PreferencesResponseDTO(
            prefs.getPreferredGender(),
            prefs.getLowestAge(),
            prefs.getHighestAge(),
            prefs.getPreferredLanguages(),
            prefs.getPreferredInterests(),
            prefs.getPreferredDistanceKm()
        );
    }
}

//private Gender preferredGender;

//private Integer lowestAge;

//private Integer highestAge;

//private List<String> preferredLanguages;

//private List<String> preferredInterests;

//private County preferredCounty;