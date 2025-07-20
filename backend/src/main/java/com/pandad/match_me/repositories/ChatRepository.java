package com.pandad.match_me.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pandad.match_me.models.Chat;

public interface ChatRepository extends JpaRepository<Chat, Long> {
    List<Chat> findBySenderIdAndReceiverIdOrderByTimestamp(Long senderId, Long receiverId);
    
    @Query("SELECT c FROM Chat c WHERE (c.senderId = :userId1 AND c.receiverId = :userId2) OR (c.senderId = :userId2 AND c.receiverId = :userId1) ORDER BY c.timestamp")
    List<Chat> findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderByTimestamp(@Param("userId1") Long userId1, @Param("userId2") Long userId2, @Param("userId1") Long userId1Copy, @Param("userId2") Long userId2Copy);
    
    @Query("SELECT c FROM Chat c WHERE (c.senderId = :user1 AND c.receiverId = :user2) OR (c.senderId = :user2 AND c.receiverId = :user1) ORDER BY c.timestamp")
    List<Chat> findChatHistoryBetweenUsers(@Param("user1") Long user1, @Param("user2") Long user2);
    
    // Find unread messages for a specific receiver
    List<Chat> findBySenderIdAndReceiverIdAndIsReadFalse(Long senderId, Long receiverId);
    
    // Count unread messages grouped by sender for a specific receiver
    @Query("SELECT c.senderId, COUNT(c) FROM Chat c WHERE c.receiverId = :receiverId AND c.isRead = false GROUP BY c.senderId")
    List<Object[]> countUnreadMessagesBySender(@Param("receiverId") Long receiverId);
    
    // Count total unread messages for a user
    @Query("SELECT COUNT(c) FROM Chat c WHERE c.receiverId = :receiverId AND c.isRead = false")
    Long countUnreadMessages(@Param("receiverId") Long receiverId);
}