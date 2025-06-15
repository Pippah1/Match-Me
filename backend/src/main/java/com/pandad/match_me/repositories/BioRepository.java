package com.pandad.match_me.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pandad.match_me.models.Bio;

public interface BioRepository extends JpaRepository<Bio, Long> {
    Optional<Bio> findByUserId(Long userId);
}
