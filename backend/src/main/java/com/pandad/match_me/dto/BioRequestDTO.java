package com.pandad.match_me.dto;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class BioRequestDTO {
    
    @Enumerated(EnumType.STRING)
    @NotNull(message = "Gender is required")
    private Gender gender;

    @Size(min = 0, max = 150, message = "Age should be between 0 and 150")
    @NotNull(message = "Age is required")
    private Integer age;

    @NotNull(message = "Atleast 1 language is required")
    private List<String> languages;

    @NotNull(message = "Atleast 3 interests are required")
    @Size(min = 3, message = "Please select atleast 3 interests")
    private List<String> interests;

    @NotNull(message = "Select a county")
    private County county;

    public BioRequestDTO() {}

    public Gender getGender() {
        return gender;
    }

    public void setGender(Gender gender) {
        this.gender = gender;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public List<String> getLanguages() {
        return languages;
    }

    public void setLanguages(List<String> languages) {
        this.languages = languages;
    }

    public List<String> getInterests() {
        return interests;
    }

    public void setInterests(List<String> interests) {
        this.interests = interests;
    }

    public County getCounty() {
        return county;
    }

    public void setCounty(County county) {
        this.county = county;
    }
}