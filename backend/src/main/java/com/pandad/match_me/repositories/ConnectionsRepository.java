package com.pandad.match_me.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pandad.match_me.models.Connections;

public interface ConnectionsRepository extends JpaRepository<Connections, Long> {
    
}