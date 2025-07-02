package com.pandad.match_me.dto;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;

public class BioResponseDTO {
    
    private Gender gender;
    private Integer age;
    private List<String> languages;
    private List<Interests> interests;
    private County county;

    public BioResponseDTO(Gender gender, Integer age, List<String> languages, List<Interests> interests, County county) {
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