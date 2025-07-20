package com.pandad.match_me.controllers;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.pandad.match_me.dto.TypingIndicator;
import com.pandad.match_me.models.Chat;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.ChatRepository;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.ChatService;

@RestController
public class ChatController {
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @Autowired
    private ChatRepository chatRepo;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ChatService chatService;

    private Long getAuthenticatedUserId(Authentication auth) { 
        System.out.println("ChatController - Authentication object: " + auth);
        System.out.println("ChatController - Is authenticated: " + (auth != null ? auth.isAuthenticated() : "auth is null"));
        System.out.println("ChatController - Principal: " + (auth != null ? auth.getPrincipal() : "auth is null"));
        
        if (auth == null || !auth.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated");
        }
        
        Object principal = auth.getPrincipal();
        
        if (principal instanceof User) {
            User authenticatedUser = (User) principal;
            System.out.println("ChatController - Authenticated user ID: " + authenticatedUser.getId());
            return authenticatedUser.getId();
        }
        
        System.out.println("ChatController - Principal class: " + principal.getClass().getName());
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authentication principal");
    }

    @MessageMapping("/chat")
    public void processMessage(@Payload Chat message, Authentication auth) {
 
        Long senderId = getAuthenticatedUserId(auth);

        message.setSenderId(senderId);

        Chat savedMessage = new Chat();
        savedMessage.setSenderId(message.getSenderId());
        savedMessage.setReceiverId(message.getReceiverId());
        savedMessage.setContent(message.getContent());
        savedMessage.setTimestamp(LocalDateTime.now());
        chatRepo.save(savedMessage);


        messagingTemplate.convertAndSendToUser(
                message.getReceiverId().toString(),
                "/queue/messages",
                message
        );
    }

    @MessageMapping("/typing")
    public void typing(@Payload TypingIndicator indicator) {
        messagingTemplate.convertAndSendToUser(
                indicator.getReceiverId().toString(),
                "/queue/typing",
                indicator
        );
    }

    @GetMapping("/chat/{userId}")
    public ResponseEntity<List<Chat>> getChatHistory(@PathVariable Long userId, Authentication auth) {
        Long currentUserId = getAuthenticatedUserId(auth);
        
        System.out.println("Getting chat history between users: " + currentUserId + " and " + userId);
        
        // Use ChatService for better logging and persistence verification
        List<Chat> allMessages = chatService.getChatHistory(currentUserId, userId);
        
        System.out.println("Total messages retrieved: " + allMessages.size());
        
        // Log some details for debugging persistence
        if (!allMessages.isEmpty()) {
            System.out.println("First message ID: " + allMessages.get(0).getId() + " - " + allMessages.get(0).getContent());
            System.out.println("Last message ID: " + allMessages.get(allMessages.size() - 1).getId() + " - " + allMessages.get(allMessages.size() - 1).getContent());
        }
        
        return ResponseEntity.ok(allMessages);
    }

    @PostMapping("/chat/save")
    public ResponseEntity<?> saveMessage(@RequestBody Chat message, Authentication auth) {
        try {
            Long authenticatedUserId = getAuthenticatedUserId(auth);
            
            System.out.println("Saving message from " + message.getSenderId() + " to " + message.getReceiverId());
            System.out.println("Authenticated user: " + authenticatedUserId);
            System.out.println("Message content: " + message.getContent());
            
            // Check if this is a bot message (sender is different from authenticated user)
            // Allow bot messages to keep their original sender ID
            if (message.getSenderId() != null && !message.getSenderId().equals(authenticatedUserId)) {
                // This is likely a bot message or received message
                // Keep the original sender ID but validate the receiver is the authenticated user
                if (!message.getReceiverId().equals(authenticatedUserId)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body("You can only save messages where you are the sender or receiver");
                }
                System.out.println("Saving bot message with original sender ID");
            } else {
                // This is a message sent by the authenticated user
                message.setSenderId(authenticatedUserId);
                System.out.println("Saving user message");
            }
            
            message.setTimestamp(LocalDateTime.now());
            message.setRead(false); // New messages are unread by default
            Chat savedMessage = chatService.saveMessage(message);
            System.out.println("User message saved with ID: " + savedMessage.getId());
            
            // Log total message count for verification
            long totalMessages = chatService.getTotalMessageCount();
            System.out.println("Total messages in database after save: " + totalMessages);
            
            return ResponseEntity.ok(savedMessage);
        } catch (Exception e) {
            System.err.println("Error saving message: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error saving message: " + e.getMessage());
        }
    }
    
    @PostMapping("/chat/save-bot")
    public ResponseEntity<?> saveBotMessage(@RequestBody Chat message, Authentication auth) {
        try {
            Long authenticatedUserId = getAuthenticatedUserId(auth);
            
            System.out.println("Saving bot message - bot: " + message.getSenderId() + " to user: " + message.getReceiverId());
            System.out.println("Authenticated user: " + authenticatedUserId);
            System.out.println("Bot message content: " + message.getContent());
            
            // Validate the receiver is the authenticated user
            if (!message.getReceiverId().equals(authenticatedUserId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You can only receive bot messages for yourself");
            }
            
            // For bot messages, keep the original sender ID (bot ID) and set timestamp
            message.setTimestamp(LocalDateTime.now());
            message.setRead(false); // Bot messages are also unread by default
            Chat savedMessage = chatService.saveMessage(message);
            System.out.println("Bot message saved with ID: " + savedMessage.getId());
            
            // Log total message count for verification
            long totalMessages = chatService.getTotalMessageCount();
            System.out.println("Total messages in database after bot save: " + totalMessages);
            
            return ResponseEntity.ok(savedMessage);
        } catch (Exception e) {
            System.err.println("Error saving bot message: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error saving bot message: " + e.getMessage());
        }
    }
    
    @GetMapping("/chat/bot-info/{username}")
    public ResponseEntity<?> getBotInfo(@PathVariable String username) {
        try {
            User bot = userRepository.findByUsername(username);
            if (bot == null) {
                return ResponseEntity.notFound().build();
            }
            
            // Return basic bot information
            return ResponseEntity.ok(Map.of(
                "id", bot.getId(),
                "username", bot.getUsername(),
                "profilePictureUrl", bot.getProfilePictureUrl(),
                "aboutMe", bot.getAboutMe()
            ));
        } catch (Exception e) {
            System.err.println("Error getting bot info: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error getting bot info: " + e.getMessage());
        }
    }
}