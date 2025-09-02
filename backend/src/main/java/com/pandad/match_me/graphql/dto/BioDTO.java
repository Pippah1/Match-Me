package com.pandad.match_me.graphql.dto;

import java.util.List;

import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;

public class BioDTO {
    private Long id;
    private Gender gender;
    private Integer age;
    private List<Languages> languages;
    private List<Interests> interests;
    private County county;
    private UserDTO user;

    public BioDTO(Bio bio, UserDTO userDTO) {
        this.id = bio.getId();
        this.gender = bio.getGender();
        this.age = bio.getAge();
        this.languages = bio.getLanguages();
        this.interests = bio.getInterests();
        this.county = bio.getCounty();
        this.user = userDTO;
    }

    public Long getId() { return id; }
    public Gender getGender() { return gender; }
    public Integer getAge() {return age; }
    public List<Languages> getLanguages() {return languages; }
    public List<Interests> getInterests() {return interests; }
    public County getCounty() {return county; }
    public UserDTO getUser() { return user; }
}
