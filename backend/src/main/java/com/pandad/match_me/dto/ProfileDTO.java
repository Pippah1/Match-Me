package com.pandad.match_me.dto;

import java.util.List;

public class ProfileDTO {
    private Long id;
    private String username;
    private String bio;
    private Integer age;
    private String location;
    private List<String> pictures;

    public ProfileDTO() {
    }

    public ProfileDTO(Long id, String username, String bio, Integer age, String location, List<String> pictures) {
        this.id = id;
        this.username = username;
        this.bio = bio;
        this.age = age;
        this.location = location;
        this.pictures = pictures;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public List<String> getPictures() { return pictures; }
    public void setPictures(List<String> pictures) { this.pictures = pictures; }
}