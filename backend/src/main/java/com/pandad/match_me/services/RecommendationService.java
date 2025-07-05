package com.pandad.match_me.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.Preferences;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.repositories.BioRepository;
import com.pandad.match_me.repositories.PreferencesRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class RecommendationService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private BioRepository bioRepo;

    @Autowired
    private PreferencesRepository prefRepo;

    public List<Long> findMatchesForUser(Long userId) {
        Preferences prefs = prefRepo.findByUserId(userId)
        .orElseThrow(() -> new RuntimeException("Preferences not found"));

        List<Bio> candidates = bioRepo.filterAllBios(userId, prefs.getLowestAge(), prefs.getHighestAge(), prefs.getPreferredCounty());
        if (candidates.isEmpty()) {
            throw new RuntimeException("No other candidates found");
        }

        candidates.sort((bio1, bio2) -> {
            int score1 = calculateMatchScore(prefs, bio1);
            int score2 = calculateMatchScore(prefs, bio2);

            return Integer.compare(score2, score1);
        });
        
        return candidates.stream()
                         .map(bio -> bio.getUser().getId())
                         .collect(Collectors.toList());
    }

    private int calculateMatchScore(Preferences prefs, Bio bio) {
        int score = 0;

            if (bio.getInterests() != null && prefs.getPreferredInterests() != null) {
                for (Interests interest : bio.getInterests()) {
                    if (prefs.getPreferredInterests().contains(interest)) {
                        score += 10;
                    }
                }
            }

            if (bio.getLanguages() != null && prefs.getPreferredLanguages() != null) {
                for (String language : bio.getLanguages()) {
                    if (prefs.getPreferredLanguages().contains(language)) {
                        score += 10;
                    }
                }
            }

            if (bio.getGender() == prefs.getPreferredGender()) {
                score += 20;
            }
            
        return score;
    }
}

//private Gender preferredGender;

//private Integer lowestAge; (automaatselt kontrollitud, ei lisa skoori)

//private Integer highestAge; (automaatselt kontrollitud, ei lisa skoori)

//private List<String> preferredLanguages;

//private List<String> preferredInterests;

//private County preferredCounty; (automaatselt kontrollitud, ei lisa skoori)