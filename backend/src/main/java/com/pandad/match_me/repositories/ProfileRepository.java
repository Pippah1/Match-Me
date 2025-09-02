package com.pandad.match_me.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pandad.match_me.models.Profile;

public interface ProfileRepository extends JpaRepository<Profile, Long> {
    Optional<Profile> findByUserId(Long userId);
}