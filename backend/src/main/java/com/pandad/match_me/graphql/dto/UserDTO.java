package com.pandad.match_me.graphql.dto;

import com.pandad.match_me.models.User;

public class UserDTO {
    private Long id;
    private String username;
    private BioDTO bio;
    private ProfileDTO profile;

    public UserDTO(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        if (user.getBio() != null) this.bio = new BioDTO(user.getBio(), this);
        if (user.getProfile() != null) this.profile = new ProfileDTO(user.getProfile(), this);
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public BioDTO getBio() { return bio; }
    public ProfileDTO getProfile() { return profile; }
}