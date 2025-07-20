package com.pandad.match_me.models;

import java.util.List;

import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "user_preferences")
public class Preferences {
    @Id
    @GeneratedValue
    private Long id;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Gender preferredGender;

    @Column(nullable = false)
    private Integer lowestAge;

    @Column(nullable = false)
    private Integer highestAge;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @ElementCollection
    private List<Languages> preferredLanguages;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @ElementCollection
    private List<Interests> preferredInterests;

    @Column(nullable = false)
    private Integer preferredDistanceKm;

    public Preferences() {}

    public Preferences(Gender preferredGender, Integer lowestAge, Integer highestAge, List<Languages> preferredLanguages, List<Interests> preferredInterests, Integer preferredDistanceKm) {
        this.preferredGender = preferredGender;
        this.lowestAge = lowestAge;
        this.highestAge = highestAge;
        this.preferredLanguages = preferredLanguages;
        this.preferredInterests = preferredInterests;
        this.preferredDistanceKm = preferredDistanceKm;
    }

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Integer getPreferredDistanceKm() {
        return preferredDistanceKm;
    }

    public void setPreferredDistanceKm(Integer preferredDistanceKm) {
        this.preferredDistanceKm = preferredDistanceKm;
    }
}

//gender, age(max and lowest), languages, interests, county(preferred range)