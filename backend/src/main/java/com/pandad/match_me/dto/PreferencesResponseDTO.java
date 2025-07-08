package com.pandad.match_me.dto;

import java.util.List;

import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;

public class PreferencesResponseDTO {
    
    private Gender preferredGender;
    private Integer lowestAge;
    private Integer highestAge;
    private List<Languages> preferredLanguages;
    private List<Interests> preferredInterests;
    private County preferredCounty;

    public PreferencesResponseDTO(Gender preferredGender, Integer lowestAge, Integer highestAge, List<Languages> preferredLanguages, List<Interests> preferredInterests, County preferredCounty) {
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

    public List<Languages> getPreferredLanguages() {
        return preferredLanguages;
    }

    public void setPreferredLanguages(List<Languages> preferredLanguages) {
        this.preferredLanguages = preferredLanguages;
    }

    public List<Interests> getPreferredInterests() {
        return preferredInterests;
    }

    public void setPreferredInterests(List<Interests> preferredInterests) {
        this.preferredInterests = preferredInterests;
    }

    public County getPreferredCounty() {
        return preferredCounty;
    }

    public void setPreferredCounty(County preferredCounty) {
        this.preferredCounty = preferredCounty;
    }
}