package com.pandad.match_me.graphql.dto;

import com.pandad.match_me.models.Profile;

public class ProfileDTO {
    private Long id;
    private String aboutMe;
    private String profilePictureUrl;
    private UserDTO user;

    public ProfileDTO(Profile profile, UserDTO userDTO) {
        this.id = profile.getId();
        this.aboutMe = profile.getAboutMe();
        this.profilePictureUrl = profile.getProfilePictureUrl();
        this.user = userDTO;
    }

    public Long getId() { return id; }
    public String getAboutMe() { return aboutMe; }
    public String getProfilePictureUrl() {return profilePictureUrl; }
    public UserDTO getUser() { return user; }
}