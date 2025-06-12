package com.pandad.match_me.dto;

/**
 * Data Transfer Object representing a user match with detailed information
 * including the match score and compatibility metrics
 */
public class UserMatchDTO {
    private Long id;
    private String username;
    private String profileImage;
    private double matchScore;
    private Integer commonInterestsCount;
    private double distanceKm;
    
    public UserMatchDTO() {
    }
    
    public UserMatchDTO(Long id, String username, String profileImage, double matchScore, 
                       Integer commonInterestsCount, double distanceKm) {
        this.id = id;
        this.username = username;
        this.profileImage = profileImage;
        this.matchScore = matchScore;
        this.commonInterestsCount = commonInterestsCount;
        this.distanceKm = distanceKm;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getProfileImage() {
        return profileImage;
    }
    
    public void setProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }
    
    public double getMatchScore() {
        return matchScore;
    }
    
    public void setMatchScore(double matchScore) {
        this.matchScore = matchScore;
    }
    
    public Integer getCommonInterestsCount() {
        return commonInterestsCount;
    }
    
    public void setCommonInterestsCount(Integer commonInterestsCount) {
        this.commonInterestsCount = commonInterestsCount;
    }
    
    public double getDistanceKm() {
        return distanceKm;
    }
    
    public void setDistanceKm(double distanceKm) {
        this.distanceKm = distanceKm;
    }
}
