package com.pandad.match_me.repositories;

import com.pandad.match_me.models.User;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    Boolean existsByEmail(String email);
    Optional<User> findById(Long id);

    User findByUsername(String username);
    Boolean existsByUsername(String username);
}
