package com.pandad.match_me.dto.requests;

import jakarta.validation.constraints.NotBlank;

public class ProfileRequestDTO {

    @NotBlank(message = "About me is required")
    private String aboutMe;

    public ProfileRequestDTO() {}

    public String getAboutMe() {
        return aboutMe;
    }

    public void setAboutMe(String aboutMe) {
        this.aboutMe = aboutMe;
    }
}
