package com.pandad.match_me.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.pandad.match_me.models.Bio;

public interface BioRepository extends JpaRepository<Bio, Long> {
    Optional<Bio> findByUserId(Long userId);

    @Query("SELECT * FROM user_bios WHERE '")
    List<Bio> filterAllBios();
}