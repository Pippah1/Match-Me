package com.pandad.match_me.dto;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class BioRequestDTO {
    
    @Enumerated(EnumType.STRING)
    @NotNull(message = "Gender is required")
    private String gender;

    @Size(min = 0, max = 150, message = "Age should be between 0 and 150")
    @NotNull(message = "Age is required")
    private Integer age;

    public BioRequestDTO() {}

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }
}