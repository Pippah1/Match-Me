package com.pandad.match_me.dto.responses;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;

public class BioResponseDTO {

    private Gender gender;
    private Integer age;
    private List<Languages> languages;
    private List<Interests> interests;
    private County county;

    public BioResponseDTO(Gender gender, Integer age, List<Languages> languages, List<Interests> interests, County county) {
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
