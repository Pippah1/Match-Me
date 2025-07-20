package com.pandad.match_me.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pandad.match_me.models.Bio;

public interface BioRepository extends JpaRepository<Bio, Long> {
    Optional<Bio> findByUserId(Long userId);

    @Query(value = """
      SELECT *
      FROM user_bios b
      WHERE b.user_id <> :userId
        AND b.age BETWEEN :minAge AND :maxAge
        AND b.gender = :preferredGender
        AND ST_DWithin(b.location, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326), :distance)
    """, nativeQuery = true)
    List<Bio> filterAllBios(
        @Param("userId") Long userId,
        @Param("minAge") Integer minAge,
        @Param("maxAge") Integer maxAge,
        @Param("preferredGender") String preferredGender,
        @Param("lng") Double longitude,
        @Param("lat") Double latitude,
        @Param("distance") Double distanceInMeters
    );
}