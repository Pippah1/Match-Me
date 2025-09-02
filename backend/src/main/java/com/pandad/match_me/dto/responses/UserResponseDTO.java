package com.pandad.match_me.dto.responses;

public class UserResponseDTO {

    private Long id;
    private String username;

    public UserResponseDTO(Long id, String username) {
        this.id = id;
        this.username = username;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }
}
