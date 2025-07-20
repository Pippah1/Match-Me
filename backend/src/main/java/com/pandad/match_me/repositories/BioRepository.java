package com.pandad.match_me.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.enums.County;

public interface BioRepository extends JpaRepository<Bio, Long> {
    Optional<Bio> findByUserId(Long userId);

    @Query("SELECT b FROM Bio b WHERE b.user.id <> :userId AND b.age BETWEEN :minAge AND :maxAge AND b.county = :county")
    List<Bio> filterAllBios(@Param("userId") Long userId, @Param("minAge") Integer minAge, @Param("maxAge") Integer maxAge, @Param("county") County county);
}
