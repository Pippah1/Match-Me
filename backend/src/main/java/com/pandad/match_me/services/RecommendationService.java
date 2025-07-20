package com.pandad.match_me.services;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.exceptions.NoBioFoundException;
import com.pandad.match_me.exceptions.NoPreferencesFoundException;
import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.Preferences;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;
import com.pandad.match_me.repositories.BioRepository;
import com.pandad.match_me.repositories.ConnectionsRepository;
import com.pandad.match_me.repositories.PreferencesRepository;

@Service
public class RecommendationService {

    @Autowired
    private BioRepository bioRepo;

    @Autowired
    private PreferencesRepository prefRepo;

    @Autowired
    private ConnectionsRepository connectionsRepo;

    public List<Long> findMatchesForUser(Long userId) {
        Preferences prefs = prefRepo.findByUserId(userId)
        .orElseThrow(() -> new NoPreferencesFoundException("Preferences not found"));

        Bio userBio = bioRepo.findByUserId(userId)
        .orElseThrow(() -> new NoBioFoundException("User bio not found"));

        Double userLng = userBio.getLocation().getX();
        Double userLat = userBio.getLocation().getY();

        double distanceInMeters = prefs.getPreferredDistanceKm() * 1000;

        List<Bio> candidates = bioRepo.filterAllBios(
            userId,
            prefs.getLowestAge(),
            prefs.getHighestAge(),
            userLng,
            userLat,
            distanceInMeters
        );

        if (candidates.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> connectedIds = connectionsRepo.findAllConnectedUserIds(userId);

        List<Bio> filteredCandidates = candidates.stream()
        .filter(bio -> !connectedIds.contains(bio.getUser().getId()))
        .collect(Collectors.toList());

        if (filteredCandidates.isEmpty()) {
            return Collections.emptyList();
        }

        filteredCandidates.sort((bio1, bio2) -> {
            int score1 = calculateMatchScore(prefs, bio1);
            int score2 = calculateMatchScore(prefs, bio2);

            return Integer.compare(score2, score1);
        });
        
        return filteredCandidates.stream()
                         .map(bio -> bio.getUser().getId())
                         .limit(10)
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
                for (Languages language : bio.getLanguages()) {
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