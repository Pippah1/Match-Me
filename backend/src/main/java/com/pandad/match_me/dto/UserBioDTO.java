package com.pandad.match_me.dto;

import java.util.Set;

public class UserBioDTO {
    private Long id;
    private Integer age;
    private String location;
    private Double latitude;
    private Double longitude;
    private Set<String> interests;
    private String favoriteMusic;
    private String favoriteFood;
    private String hobby;
    private String personalityType;
    private String lookingFor;
    private String relationshipType;
    
    public UserBioDTO() {
    }
    
    public UserBioDTO(Long id, Integer age, String location, Set<String> interests) {
        this.id = id;
        this.age = age;
        this.location = location;
        this.interests = interests;
    }
    
    // Full constructor with all bio fields
    public UserBioDTO(Long id, Integer age, String location, Double latitude, Double longitude,
                     Set<String> interests, String favoriteMusic, String favoriteFood,
                     String hobby, String personalityType, String lookingFor, String relationshipType) {
        this.id = id;
        this.age = age;
        this.location = location;
        this.latitude = latitude;
        this.longitude = longitude;
        this.interests = interests;
        this.favoriteMusic = favoriteMusic;
        this.favoriteFood = favoriteFood;
        this.hobby = hobby;
        this.personalityType = personalityType;
        this.lookingFor = lookingFor;
        this.relationshipType = relationshipType;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Integer getAge() {
        return age;
    }
    
    public void setAge(Integer age) {
        this.age = age;
    }
    
    public String getLocation() {
        return location;
    }
    
    public void setLocation(String location) {
        this.location = location;
    }
    
    public Double getLatitude() {
        return latitude;
    }
    
    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }
    
    public Double getLongitude() {
        return longitude;
    }
    
    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }
    
    public Set<String> getInterests() {
        return interests;
    }
    
    public void setInterests(Set<String> interests) {
        this.interests = interests;
    }
    
    public String getFavoriteMusic() {
        return favoriteMusic;
    }
    
    public void setFavoriteMusic(String favoriteMusic) {
        this.favoriteMusic = favoriteMusic;
    }
    
    public String getFavoriteFood() {
        return favoriteFood;
    }
    
    public void setFavoriteFood(String favoriteFood) {
        this.favoriteFood = favoriteFood;
    }
    
    public String getHobby() {
        return hobby;
    }
    
    public void setHobby(String hobby) {
        this.hobby = hobby;
    }
    
    public String getPersonalityType() {
        return personalityType;
    }
    
    public void setPersonalityType(String personalityType) {
        this.personalityType = personalityType;
    }
    
    public String getLookingFor() {
        return lookingFor;
    }
    
    public void setLookingFor(String lookingFor) {
        this.lookingFor = lookingFor;
    }
    
    public String getRelationshipType() {
        return relationshipType;
    }
    
    public void setRelationshipType(String relationshipType) {
        this.relationshipType = relationshipType;
    }
}
