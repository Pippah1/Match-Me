package com.pandad.match_me.dto;

import java.util.List;

public class UserProfileDTO {
    private Long id;
    private String bio;
    private List<String> pictures;
    
    public UserProfileDTO() {
    }
    
    public UserProfileDTO(Long id, String bio, List<String> pictures) {
        this.id = id;
        this.bio = bio;
        this.pictures = pictures;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getBio() {
        return bio;
    }
    
    public void setBio(String bio) {
        this.bio = bio;
    }
    
    public List<String> getPictures() {
        return pictures;
    }
    
    public void setPictures(List<String> pictures) {
        this.pictures = pictures;
    }
}
