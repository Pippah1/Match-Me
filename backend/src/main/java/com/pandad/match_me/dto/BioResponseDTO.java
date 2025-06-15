package com.pandad.match_me.dto;

public class BioResponseDTO {
    
    private String gender;
    private Integer age;

    public BioResponseDTO(String gender, Integer age) {
        this.gender = gender;
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public Integer getAge() {
        return age;
    }
}

//gender and age