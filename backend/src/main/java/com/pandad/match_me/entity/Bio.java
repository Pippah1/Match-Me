package com.pandad.match_me.entity;

import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "user_bios")
public class Bio {
    @Id
    @GeneratedValue
    private Long Id;

    private String gender;
    private List<String> interests;
    private String location;
    private Integer age;
    private Integer searchRadius;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}
