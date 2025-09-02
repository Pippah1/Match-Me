package com.pandad.match_me.dto.responses;

public class ProfileResponseDTO {
    private String aboutMe;

    public ProfileResponseDTO(String aboutMe) {
        this.aboutMe = aboutMe;
    }

    public String getAboutMe() {
        return aboutMe;
    }

    public void setAboutMe(String aboutMe) {
        this.aboutMe = aboutMe;
    }
}