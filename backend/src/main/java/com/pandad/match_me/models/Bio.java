package com.pandad.match_me.models;

import java.util.List;

import org.locationtech.jts.geom.Point;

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
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "user_bios")
public class Bio {
    @Id
    @GeneratedValue
    private Long id;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Gender gender;

    @Column(nullable = false)
    @Size(min = 1, max = 150)
    private Integer age;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @ElementCollection
    private List<Languages> languages;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @ElementCollection
    private List<Interests> interests;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private County county;

    @Column(columnDefinition = "geography(Point,4326)")
    private Point location;

    public Bio() {}

    public Bio(Gender gender, Integer age, List<Languages> languages, List<Interests> interests, County county, Point location) {
        this.gender = gender;
        this.age = age;
        this.languages = languages;
        this.interests = interests;
        this.county = county;
        this.location = location;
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

    public Point getLocation() {
        return location;
    }

    public void setLocation(Point location) {
        this.location = location;
    }
}