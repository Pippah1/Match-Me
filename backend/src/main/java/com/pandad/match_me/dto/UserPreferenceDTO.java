package com.pandad.match_me.dto;

public class UserPreferenceDTO {
    private Long id;
    private Long userId;
    private Integer minAgePreference;
    private Integer maxAgePreference;
    private String locationPreference;
    private Integer maxDistance; // in kilometers
    private String interestsPreference;
    private String lookingFor;
    
    public UserPreferenceDTO() {
    }
    
    public UserPreferenceDTO(Long id, Long userId, Integer minAgePreference, Integer maxAgePreference, 
                           String locationPreference, Integer maxDistance, 
                           String interestsPreference, String lookingFor) {
        this.id = id;
        this.userId = userId;
        this.minAgePreference = minAgePreference;
        this.maxAgePreference = maxAgePreference;
        this.locationPreference = locationPreference;
        this.maxDistance = maxDistance;
        this.interestsPreference = interestsPreference;
        this.lookingFor = lookingFor;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public Integer getMinAgePreference() {
        return minAgePreference;
    }
    
    public void setMinAgePreference(Integer minAgePreference) {
        this.minAgePreference = minAgePreference;
    }
    
    public Integer getMaxAgePreference() {
        return maxAgePreference;
    }
    
    public void setMaxAgePreference(Integer maxAgePreference) {
        this.maxAgePreference = maxAgePreference;
    }
    
    public String getLocationPreference() {
        return locationPreference;
    }
    
    public void setLocationPreference(String locationPreference) {
        this.locationPreference = locationPreference;
    }
    
    public Integer getMaxDistance() {
        return maxDistance;
    }
    
    public void setMaxDistance(Integer maxDistance) {
        this.maxDistance = maxDistance;
    }
    
    public String getInterestsPreference() {
        return interestsPreference;
    }
    
    public void setInterestsPreference(String interestsPreference) {
        this.interestsPreference = interestsPreference;
    }
    
    public String getLookingFor() {
        return lookingFor;
    }
    
    public void setLookingFor(String lookingFor) {
        this.lookingFor = lookingFor;
    }
}
