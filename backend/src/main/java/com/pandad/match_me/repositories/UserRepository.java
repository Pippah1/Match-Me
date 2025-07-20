package com.pandad.match_me.repositories;

import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.Role;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    Boolean existsByEmail(String email);
    Boolean existsByRole(Role role);
    List<User> findByRole(Role role);

    User findByUsername(String username);
    Boolean existsByUsername(String username);
}
