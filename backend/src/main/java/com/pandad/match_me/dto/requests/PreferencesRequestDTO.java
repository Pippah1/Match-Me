package com.pandad.match_me.dto.requests;

import java.util.List;

import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class PreferencesRequestDTO {

    @NotNull(message = "Preferred gender is required")
    private Gender preferredGender;

    @Min(value = 18, message = "Lowest age must be atleast 18")
    @Max(value = 150, message = "Lowest age must be less than or equal to 150")
    @NotNull(message = "Lowest age is required")
    private Integer lowestAge;

    @Min(value = 18, message = "Highest age must be atleast 18")
    @Max(value = 150, message = "Highest age must be less than or equal to 150")
    @NotNull(message = "Highest age is required")
    private Integer highestAge;

    @NotNull(message = "Preferred languages are required")
    @Size(min = 1, message = "Atleast 1 language is required")
    private List<Languages> preferredLanguages;

    @NotNull(message = "Preferred interests are required")
    @Size(min = 1, message = "At least one preferred interest is required")
    private List<Interests> preferredInterests;

    @NotNull(message = "Preferred distance is required")
    @Min(value = 1, message = "Preferred distance must be at least 1 km")
    private Integer preferredDistanceKm;

    public PreferencesRequestDTO() {}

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

    public Integer getPreferredDistanceKm() {
        return preferredDistanceKm;
    }

    public void setPreferredDistanceKm(Integer preferredDistanceKm) {
        this.preferredDistanceKm = preferredDistanceKm;
    }
}
