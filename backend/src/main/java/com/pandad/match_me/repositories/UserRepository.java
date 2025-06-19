package com.pandad.match_me.repositories;

import com.pandad.match_me.models.User;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    Boolean existsByEmail(String email);

    User findByUsername(String username);
    Boolean existsByUsername(String username);
}
