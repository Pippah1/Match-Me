package com.pandad.match_me.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserRequestDTO {
    @Email(message = "Not a valid email")
    @NotBlank(message = "Email is required")
    private String email;

    @Size(min = 6, max = 20, message = "Password length should be between 6 and 20")
    @NotBlank(message = "Password is required")
    private String password;

    public UserRequestDTO() {}

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}