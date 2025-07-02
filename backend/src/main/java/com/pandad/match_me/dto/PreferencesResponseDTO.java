package com.pandad.match_me.dto;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;

public class PreferencesResponseDTO {
    
    private Gender preferredGender;
    private Integer lowestAge;
    private Integer highestAge;
    private List<String> preferredLanguages;
    private List<String> preferredInterests;
    private County preferredCounty;

    public PreferencesResponseDTO(Gender preferredGender, Integer lowestAge, Integer highestAge, List<String> preferredLanguages, List<String> preferredInterests, County preferredCounty) {
        this.preferredGender = preferredGender;
        this.lowestAge = lowestAge;
        this.highestAge = highestAge;
        this.preferredLanguages = preferredLanguages;
        this.preferredInterests = preferredInterests;
        this.preferredCounty = preferredCounty;
    }

    public Gender getPreferredGender() {
        return preferredGender;
    }

    public void setPreferredGender(Gender preferredGender) {
        this.preferredGender = preferredGender;
    }

    public Integer getLowestAge() {
        return lowestAge;
    }

    public void setLowestAge(Integer lowestAge) {
        this.lowestAge = lowestAge;
    }

    public Integer getHighestAge() {
        return highestAge;
    }

    public void setHighestAge(Integer highestAge) {
        this.highestAge = highestAge;
    }

    public List<String> getPreferredLanguages() {
        return preferredLanguages;
    }

    public void setPreferredLanguages(List<String> preferredLanguages) {
        this.preferredLanguages = preferredLanguages;
    }

    public List<String> getPreferredInterests() {
        return preferredInterests;
    }

    public void setPreferredInterests(List<String> preferredInterests) {
        this.preferredInterests = preferredInterests;
    }

    public County getPreferredCounty() {
        return preferredCounty;
    }

    public void setPreferredCounty(County preferredCounty) {
        this.preferredCounty = preferredCounty;
    }
}