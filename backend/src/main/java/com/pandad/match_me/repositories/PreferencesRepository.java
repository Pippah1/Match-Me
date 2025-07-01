package com.pandad.match_me.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pandad.match_me.models.Preferences;

public interface PreferencesRepository extends JpaRepository<Preferences, Long> {
    Optional<Preferences> findByUserId(Long userId);
}
