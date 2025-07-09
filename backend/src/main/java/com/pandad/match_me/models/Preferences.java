package com.pandad.match_me.models;

import java.util.List;

import com.pandad.match_me.models.enums.County;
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

    //somehow get the geographical data stuff here;
    @Column(nullable = false)
    private County preferredCounty;

    public Preferences() {}

    public Preferences(Gender preferredGender, Integer lowestAge, Integer highestAge, List<Languages> preferredLanguages, List<Interests> preferredInterests, County preferredCounty) {
        this.preferredGender = preferredGender;
        this.lowestAge = lowestAge;
        this.highestAge = highestAge;
        this.preferredLanguages = preferredLanguages;
        this.preferredInterests = preferredInterests;
        this.preferredCounty = preferredCounty;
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

    public County getPreferredCounty() {
        return preferredCounty;
    }

    public void setPreferredCounty(County preferredCounty) {
        this.preferredCounty = preferredCounty;
    }
}

//gender, age(max and lowest), languages, interests, county(preferred range)