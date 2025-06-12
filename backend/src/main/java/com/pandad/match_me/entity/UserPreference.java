package com.pandad.match_me.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "min_age")
    private Integer minAgePreference;

    @Column(name = "max_age")
    private Integer maxAgePreference;

    private String locationPreference;

    @Column(name = "max_distance")
    private Integer maxDistance; // in kilometers

    @Column(name = "interests_preference")
    private String interestsPreference;
    
    @Column(name = "looking_for")
    private String lookingFor; // what type of relationship they're looking for

    // Constructor
    public UserPreference() {
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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
