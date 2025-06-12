package com.pandad.match_me.dto;

import java.util.List;

public class ProfileUpdateRequest {
    private String bio;
    private Integer age;
    private String location;
    private List<String> pictures;

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public List<String> getPictures() { return pictures; }
    public void setPictures(List<String> pictures) { this.pictures = pictures; }
}