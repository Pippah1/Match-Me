package com.pandad.match_me.dto;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;

public class BioResponseDTO {
    
    private Gender gender;
    private Integer age;
    private List<String> languages;
    private List<String> interests;
    private County county;

    public BioResponseDTO(Gender gender, Integer age, List<String> languages, List<String> interests, County county) {
        this.gender = gender;
        this.age = age;
        this.languages = languages;
        this.interests = interests;
        this.county = county;
    }

    public Gender getGender() {
        return gender;
    }

    public Integer getAge() {
        return age;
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

//gender and age