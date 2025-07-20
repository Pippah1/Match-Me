package com.pandad.match_me.dto;

import jakarta.validation.constraints.NotBlank;

public class ProfileDTO {

    @NotBlank(message = "About me is required")
    private String aboutMe;

    public ProfileDTO() {}

    public String getAboutMe() {
        return aboutMe;
    }

    public void setAboutMe(String aboutMe) {
        this.aboutMe = aboutMe;
    }
}
