package com.pandad.match_me.dto;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class BioRequestDTO {
    
    @NotNull(message = "Gender is required")
    private Gender gender;

    @Min(value = 18, message = "Lowest age must be atleast 18")
    @Max(value = 150, message = "Highest age must be less than or equal to 150")
    @NotNull(message = "Age is required")
    private Integer age;

    @NotNull(message = "Atleast 1 language is required")
    @Size(min = 1, message = "Atleast 1 language is required")
    private List<Languages> languages;

    @NotNull(message = "Atleast 3 interests are required")
    @Size(min = 3, message = "Please select atleast 3 interests")
    private List<Interests> interests;

    @NotNull(message = "County is required")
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

    public List<Languages> getLanguages() {
        return languages;
    }

    public void setLanguages(List<Languages> languages) {
        this.languages = languages;
    }

    public List<Interests> getInterests() {
        return interests;
    }

    public void setInterests(List<Interests> interests) {
        this.interests = interests;
    }

    public County getCounty() {
        return county;
    }

    public void setCounty(County county) {
        this.county = county;
    }
}