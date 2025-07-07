package com.pandad.match_me.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pandad.match_me.models.Chat;

public interface ChatRepository extends JpaRepository<Chat, Long> {
    List<Chat> findBySenderIdAndReceiverIdOrderByTimestamp(Long senderId, Long receiverId);
}