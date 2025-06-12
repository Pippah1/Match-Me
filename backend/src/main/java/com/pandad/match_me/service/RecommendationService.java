package com.pandad.match_me.service;

import com.pandad.match_me.dto.IdDTO;
import com.pandad.match_me.dto.UserMatchDTO;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.entity.UserPreference;
import com.pandad.match_me.repository.UserRepository;
import com.pandad.match_me.utils.GeoUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {
      private final UserRepository userRepository;
    
    @Autowired
    public RecommendationService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    /**
     * Get personalized recommendations for a user based on their preferences and compatibility
     * with other users. The recommendations are sorted by match score (highest first).
     *
     * @param userId The ID of the user requesting recommendations
     * @return List of up to 10 user IDs that match the user's preferences
     */
    public List<IdDTO> getRecommendations(Long userId) {
        Optional<User> currentUserOpt = userRepository.findById(userId);
        if (currentUserOpt.isEmpty()) {
            return Collections.emptyList(); // User not found
        }
        
        User currentUser = currentUserOpt.get();
        if (!currentUser.isProfileCompleted()) {
            return Collections.emptyList(); // User must complete profile before getting recommendations
        }
        
        List<User> allUsers = userRepository.findAll();
        
        // User preference contains what the user is looking for
        UserPreference userPreference = currentUser.getPreference();
        
        List<UserMatch> matchedUsers = new ArrayList<>();
        
        for (User potentialMatch : allUsers) {
            // Skip self, incomplete profiles, and already dismissed recommendations
            if (potentialMatch.getId().equals(userId) || 
                !potentialMatch.isProfileCompleted() ||
                currentUser.getDismissedRecommendations().contains(potentialMatch.getId())) {
                continue;
            }
            
            // Calculate match score
            double matchScore = calculateMatchScore(currentUser, userPreference, potentialMatch);
            
            // If match score is above threshold, add to list
            if (matchScore > 0) {
                matchedUsers.add(new UserMatch(potentialMatch.getId(), matchScore));
            }
        }
        
        // Sort by match score (highest first)
        matchedUsers.sort(Comparator.comparing(UserMatch::score).reversed());
        
        // Return top 10 matches
        return matchedUsers.stream()
                .limit(10)
                .map(match -> new IdDTO(match.userId()))
                .collect(Collectors.toList());
    }
    
    /**
     * Get enriched personalized recommendations with match scores and compatibility details
     * 
     * @param userId The ID of the user requesting recommendations
     * @return List of up to 10 user matches with detailed compatibility information
     */
    public List<UserMatchDTO> getEnrichedRecommendations(Long userId) {
        Optional<User> currentUserOpt = userRepository.findById(userId);
        if (currentUserOpt.isEmpty()) {
            return Collections.emptyList(); // User not found
        }
        
        User currentUser = currentUserOpt.get();
        if (!currentUser.isProfileCompleted()) {
            return Collections.emptyList(); // User must complete profile before getting recommendations
        }
        
        List<User> allUsers = userRepository.findAll();
        UserPreference userPreference = currentUser.getPreference();
        List<EnrichedUserMatch> matchedUsers = new ArrayList<>();
        
        for (User potentialMatch : allUsers) {
            // Skip self, incomplete profiles, and already dismissed recommendations
            if (potentialMatch.getId().equals(userId) || 
                !potentialMatch.isProfileCompleted() ||
                currentUser.getDismissedRecommendations().contains(potentialMatch.getId())) {
                continue;
            }
            
            // Calculate match score and detailed metrics
            MatchMetrics matchMetrics = calculateDetailedMatchMetrics(currentUser, userPreference, potentialMatch);
            
            // If match score is above threshold, add to list with detailed metrics
            if (matchMetrics.getOverallScore() > 0) {
                matchedUsers.add(new EnrichedUserMatch(
                    potentialMatch, 
                    matchMetrics.getOverallScore(),
                    matchMetrics.getCommonInterestsCount(),
                    matchMetrics.getDistanceKm()
                ));
            }
        }
        
        // Sort by match score (highest first)
        matchedUsers.sort(Comparator.comparing(EnrichedUserMatch::score).reversed());
        
        // Map to DTOs and return top 10 matches
        return matchedUsers.stream()
                .limit(10)
                .map(match -> new UserMatchDTO(
                    match.user().getId(),
                    match.user().getUsername(),
                    match.user().getProfileImage(),
                    match.score(),
                    match.commonInterestsCount(),
                    match.distanceKm()
                ))
                .collect(Collectors.toList());
    }
    
    /**
     * Dismiss a recommendation so it won't appear in future recommendations
     * 
     * @param userId The user ID dismissing the recommendation
     * @param recommendationId The ID of the recommendation to dismiss
     */
    public void dismissRecommendation(Long userId, Long recommendationId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return; // User not found
        }
        
        User user = userOpt.get();
        user.dismissRecommendation(recommendationId);
        userRepository.save(user);
    }
    
    /**
     * Get sample recommendations that anyone can view without being logged in.
     * This provides a demo experience for users who aren't authenticated.
     *
     * @return List of sample user IDs for recommendations
     */
    public List<IdDTO> getSampleRecommendations() {
        // Get some sample users to show as recommendations
        List<User> sampleUsers = userRepository.findAll().stream()
                .filter(User::isProfileCompleted)
                .limit(10)
                .collect(Collectors.toList());
        
        return sampleUsers.stream()
                .map(user -> new IdDTO(user.getId()))
                .collect(Collectors.toList());
    }
    
    /**
     * Detailed match metrics calculated for a potential match
     */
    private static class MatchMetrics {
        private final double overallScore;
        private final int commonInterestsCount;
        private final double distanceKm;
        
        public MatchMetrics(double overallScore, int commonInterestsCount, double distanceKm) {
            this.overallScore = overallScore;
            this.commonInterestsCount = commonInterestsCount;
            this.distanceKm = distanceKm;
        }
        
        public double getOverallScore() {
            return overallScore;
        }
        
        public int getCommonInterestsCount() {
            return commonInterestsCount;
        }
        
        public double getDistanceKm() {
            return distanceKm;
        }
    }
    
    /**
     * Calculate detailed match metrics between a user and a potential match
     * based on various compatibility factors
     *
     * @param user The user requesting recommendations
     * @param userPreference The user's preferences
     * @param potentialMatch The potential match
     * @return Detailed match metrics
     */
    private MatchMetrics calculateDetailedMatchMetrics(User user, UserPreference userPreference, User potentialMatch) {
        double score = 0;
        double maxScore = 0;
        int commonInterestsCount = 0;
        double distanceKm = -1;
        
        // Check if within age preferences (this is a must-have)
        if (userPreference != null && userPreference.getMinAgePreference() != null && userPreference.getMaxAgePreference() != null) {
            Integer matchAge = potentialMatch.getAge();
            if (matchAge == null || matchAge < userPreference.getMinAgePreference() || 
                matchAge > userPreference.getMaxAgePreference()) {
                return new MatchMetrics(0, 0, -1); // Age out of preference range, no match
            }
        }
        
        // Check location/distance (this is a must-have)
        if (user.getLatitude() != null && user.getLongitude() != null &&
            potentialMatch.getLatitude() != null && potentialMatch.getLongitude() != null && 
            userPreference != null && userPreference.getMaxDistance() != null) {
            
            distanceKm = GeoUtils.calculateDistance(
                user.getLatitude(), user.getLongitude(),
                potentialMatch.getLatitude(), potentialMatch.getLongitude()
            );
            
            if (distanceKm > userPreference.getMaxDistance()) {
                return new MatchMetrics(0, 0, distanceKm); // Too far away, no match
            }
            
            // Add distance score (closer is better)
            double distanceScore = 20 * (1 - (distanceKm / userPreference.getMaxDistance()));
            score += distanceScore;
            maxScore += 20;
        }
        
        // Check relationship type (this is a must-have)
        if (user.getLookingFor() != null && potentialMatch.getRelationshipType() != null) {
            if (!user.getLookingFor().equals(potentialMatch.getRelationshipType())) {
                return new MatchMetrics(0, 0, distanceKm); // Looking for different relationship types, no match
            }
            
            // Add relationship type match score
            score += 15;
            maxScore += 15;
        }
        
        // Check interests (weighted heavily)
        if (user.getInterests() != null && potentialMatch.getInterests() != null && 
            !user.getInterests().isEmpty() && !potentialMatch.getInterests().isEmpty()) {
            
            Set<String> commonInterests = new HashSet<>(user.getInterests());
            commonInterests.retainAll(potentialMatch.getInterests());
            
            commonInterestsCount = commonInterests.size();
            double interestScore = 30 * ((double) commonInterestsCount / 
                                         Math.max(user.getInterests().size(), potentialMatch.getInterests().size()));
            score += interestScore;
            maxScore += 30;
        }
        
        // Check personality type compatibility (important but not a dealbreaker)
        if (user.getPersonalityType() != null && potentialMatch.getPersonalityType() != null) {
            if (user.getPersonalityType().equals(potentialMatch.getPersonalityType())) {
                score += 10; // Exactly the same personality type
            } else if (arePersonalitiesCompatible(user.getPersonalityType(), potentialMatch.getPersonalityType())) {
                score += 15; // Compatible personality types are even better than same
            }
            maxScore += 15;
        }
        
        // Check music preferences (nice to have)
        if (user.getFavoriteMusic() != null && potentialMatch.getFavoriteMusic() != null) {
            String[] userMusic = user.getFavoriteMusic().toLowerCase().split(",\\s*");
            String[] matchMusic = potentialMatch.getFavoriteMusic().toLowerCase().split(",\\s*");
            
            Set<String> userMusicSet = new HashSet<>(Arrays.asList(userMusic));
            Set<String> matchMusicSet = new HashSet<>(Arrays.asList(matchMusic));
            
            Set<String> commonMusic = new HashSet<>(userMusicSet);
            commonMusic.retainAll(matchMusicSet);
            
            double musicScore = 10 * ((double) commonMusic.size() / 
                                     Math.max(userMusicSet.size(), matchMusicSet.size()));
            score += musicScore;
            maxScore += 10;
        }
        
        // Check food preferences (nice to have)
        if (user.getFavoriteFood() != null && potentialMatch.getFavoriteFood() != null) {
            String[] userFood = user.getFavoriteFood().toLowerCase().split(",\\s*");
            String[] matchFood = potentialMatch.getFavoriteFood().toLowerCase().split(",\\s*");
            
            Set<String> userFoodSet = new HashSet<>(Arrays.asList(userFood));
            Set<String> matchFoodSet = new HashSet<>(Arrays.asList(matchFood));
            
            Set<String> commonFood = new HashSet<>(userFoodSet);
            commonFood.retainAll(matchFoodSet);
            
            double foodScore = 10 * ((double) commonFood.size() / 
                                    Math.max(userFoodSet.size(), matchFoodSet.size()));
            score += foodScore;
            maxScore += 10;
        }
        
        // Check hobby compatibility (nice to have)
        if (user.getHobby() != null && potentialMatch.getHobby() != null) {
            String[] userHobbies = user.getHobby().toLowerCase().split(",\\s*");
            String[] matchHobbies = potentialMatch.getHobby().toLowerCase().split(",\\s*");
            
            Set<String> userHobbySet = new HashSet<>(Arrays.asList(userHobbies));
            Set<String> matchHobbySet = new HashSet<>(Arrays.asList(matchHobbies));
            
            Set<String> commonHobbies = new HashSet<>(userHobbySet);
            commonHobbies.retainAll(matchHobbySet);
            
            double hobbyScore = 10 * ((double) commonHobbies.size() / 
                                     Math.max(userHobbySet.size(), matchHobbySet.size()));
            score += hobbyScore;
            maxScore += 10;
        }
        
        double overallScore = maxScore > 0 ? (score / maxScore) * 100 : 0;
        return new MatchMetrics(overallScore, commonInterestsCount, distanceKm);
    }
    
    /**
     * Calculate a match score between a user and a potential match
     * based on various compatibility factors
     *
     * @param user The user requesting recommendations
     * @param userPreference The user's preferences
     * @param potentialMatch The potential match
     * @return A score from 0 to 100 representing compatibility (0 means no match)
     */
    private double calculateMatchScore(User user, UserPreference userPreference, User potentialMatch) {
        MatchMetrics metrics = calculateDetailedMatchMetrics(user, userPreference, potentialMatch);
        return metrics.getOverallScore();
    }
    
    /**
     * Check if two personality types are compatible
     * This is a simplified implementation and could be expanded with more psychology-based rules
     */
    private boolean arePersonalitiesCompatible(String type1, String type2) {
        // Example for MBTI: opposites often attract
        // This is a very simplified implementation
        if (type1.length() != 4 || type2.length() != 4) {
            return false; // Not valid MBTI types
        }
        
        // Check if at least 2 letters are different, which often indicates complementary traits
        int differences = 0;
        for (int i = 0; i < 4; i++) {
            if (type1.charAt(i) != type2.charAt(i)) {
                differences++;
            }
        }
        
        return differences >= 2 && differences <= 3;
    }
    
    /**
     * Record class to store a user ID and their match score
     */
    private record UserMatch(Long userId, double score) {}
    
    /**
     * Record class to store enriched user match information
     */
    private record EnrichedUserMatch(User user, double score, int commonInterestsCount, double distanceKm) {}
}
