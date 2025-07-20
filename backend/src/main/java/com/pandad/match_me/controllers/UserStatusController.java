package com.pandad.match_me.controllers;

import com.pandad.match_me.models.Chat;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.ChatRepository;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.UserStatusService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class UserStatusController {

    @Autowired
    private UserStatusService userStatusService;

    @Autowired
    private ChatRepository chatRepository;
    
    @Autowired
    private UserRepository userRepository;

    @GetMapping("/user-status/{userId}")
    public ResponseEntity<Map<String, Object>> getUserStatus(@PathVariable Long userId) {
        Map<String, Object> status = new HashMap<>();
        status.put("isOnline", userStatusService.isUserOnline(userId));
        status.put("lastSeen", userStatusService.getUserLastSeen(userId));
        
        return ResponseEntity.ok(status);
    }

    @GetMapping("/unread-messages")
    public ResponseEntity<Map<String, Integer>> getUnreadMessagesCounts(Principal principal) {
        System.out.println("UserStatusController - getUnreadMessages - Principal: " + principal);
        System.out.println("UserStatusController - getUnreadMessages - Principal class: " + (principal != null ? principal.getClass().getName() : "null"));
        System.out.println("UserStatusController - getUnreadMessages - Principal name: " + (principal != null ? principal.getName() : "null"));
        
        if (principal == null) {
            System.out.println("UserStatusController - getUnreadMessages - Principal is null");
            return ResponseEntity.badRequest().build();
        }
        
        String email = principal.getName();
        System.out.println("UserStatusController - getUnreadMessages - Email extracted: " + email);
        
        // Look up user by email to get userId
        User user = userRepository.findByEmail(email);
        if (user == null) {
            System.out.println("UserStatusController - getUnreadMessages - User not found for email: " + email);
            return ResponseEntity.badRequest().build();
        }
        
        Long userId = user.getId();
        System.out.println("UserStatusController - getUnreadMessages - UserId: " + userId);
        
        // Get unread messages grouped by sender
        List<Object[]> unreadCounts = chatRepository.countUnreadMessagesBySender(userId);
        
        Map<String, Integer> unreadCountsMap = new HashMap<>();
        int totalUnread = 0;
        
        for (Object[] result : unreadCounts) {
            Long senderId = (Long) result[0];
            Long count = (Long) result[1];
            unreadCountsMap.put(senderId.toString(), count.intValue());
            totalUnread += count.intValue();
        }
        
        Map<String, Integer> response = new HashMap<>();
        response.put("total", totalUnread);
        unreadCountsMap.forEach((key, value) -> response.put("from_" + key, value));
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/mark-messages-read/{senderId}")
    public ResponseEntity<Void> markMessagesAsRead(@PathVariable Long senderId, Principal principal) {
        System.out.println("UserStatusController - markMessagesAsRead - Principal: " + principal);
        System.out.println("UserStatusController - markMessagesAsRead - Principal name: " + (principal != null ? principal.getName() : "null"));
        System.out.println("UserStatusController - markMessagesAsRead - SenderId: " + senderId);
        
        if (principal == null) {
            System.out.println("UserStatusController - markMessagesAsRead - Principal is null");
            return ResponseEntity.badRequest().build();
        }
        
        String email = principal.getName();
        // Look up user by email to get userId
        User user = userRepository.findByEmail(email);
        if (user == null) {
            System.out.println("UserStatusController - markMessagesAsRead - User not found for email: " + email);
            return ResponseEntity.badRequest().build();
        }
        
        Long userId = user.getId();
        System.out.println("UserStatusController - markMessagesAsRead - UserId: " + userId);
        
        // Mark all unread messages from this sender as read
        List<Chat> unreadMessages = chatRepository.findBySenderIdAndReceiverIdAndIsReadFalse(senderId, userId);
        for (Chat message : unreadMessages) {
            message.setRead(true);
        }
        chatRepository.saveAll(unreadMessages);
        
        return ResponseEntity.ok().build();
    }
}
