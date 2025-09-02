package com.pandad.match_me.controllers;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.dto.TypingIndicator;
import com.pandad.match_me.models.Chat;
import com.pandad.match_me.models.Profile;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.ChatRepository;
import com.pandad.match_me.repositories.ProfileRepository;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.ChatService;
import com.pandad.match_me.utils.SecurityUtils;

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
    private ProfileRepository profileRepository;

    @Autowired
    private ChatService chatService;

    @MessageMapping("/chat")
    public void processMessage(@Payload Chat message, Principal principal) {
        try {
            System.out.println(principal);
            System.out.println(principal.getName());

            Long senderId = Long.parseLong(principal.getName());
            message.setSenderId(senderId);

            Chat savedMessage = new Chat();
            savedMessage.setSenderId(message.getSenderId());
            savedMessage.setReceiverId(message.getReceiverId());
            savedMessage.setContent(message.getContent());
            savedMessage.setTimestamp(LocalDateTime.now());
            savedMessage.setRead(false);
            
            Chat dbMessage = chatRepo.save(savedMessage);
            
            messagingTemplate.convertAndSendToUser(
                    message.getReceiverId().toString(),
                    "/queue/messages",
                    dbMessage
            );

            messagingTemplate.convertAndSend(
                    "/topic/messages/" + message.getReceiverId(),
                    dbMessage
            );
            
            System.out.println("Message sent from " + senderId + " to " + message.getReceiverId() + ": " + message.getContent());
            
        } catch (Exception e) {
            System.err.println("Error processing WebSocket message: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @MessageMapping("/typing")
    public void typing(@Payload TypingIndicator indicator) {
        try {
            
            messagingTemplate.convertAndSendToUser(
                    indicator.getReceiverId().toString(),
                    "/queue/typing",
                    indicator
            );
            System.out.println("Typing indicator: User " + indicator.getSenderId() +
                             " is " + (indicator.getTyping() ? "typing" : "stopped typing") +
                             " to user " + indicator.getReceiverId());
        } catch (Exception e) {
            System.err.println("Error sending typing indicator: " + e.getMessage());
        }
    }

    @GetMapping("/chat/{userId}")
    public ResponseEntity<Page<Chat>> getChatHistory(
        @PathVariable Long userId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        Authentication auth) {

        Long currentUserId = SecurityUtils.getAuthenticatedUserId(auth);

        System.out.println("Getting chat history between users: " + currentUserId + " and " + userId);

        Page<Chat> pagedMessages = chatService.getChatHistory(currentUserId, userId, page, size);

        System.out.println("Total messages retrieved: " + pagedMessages.getNumberOfElements());

        if (!pagedMessages.isEmpty()) {
            System.out.println("First message ID: " + pagedMessages.getContent().get(0).getId() + " - " + pagedMessages.getContent().get(0).getContent());
            System.out.println("Last message ID: " + pagedMessages.getContent().get(pagedMessages.getNumberOfElements() - 1).getId() + " - " + pagedMessages.getContent().get(pagedMessages.getNumberOfElements() - 1).getContent());
        }

        return ResponseEntity.ok(pagedMessages);
    }

    @PostMapping("/chat/save")
    public ResponseEntity<?> saveMessage(@RequestBody Chat message, Authentication auth) {
        try {
            Long authenticatedUserId = SecurityUtils.getAuthenticatedUserId(auth);

            System.out.println("Saving message from " + message.getSenderId() + " to " + message.getReceiverId());
            System.out.println("Authenticated user: " + authenticatedUserId);
            System.out.println("Message content: " + message.getContent());

            if (message.getSenderId() != null && !message.getSenderId().equals(authenticatedUserId)) {

                if (!message.getReceiverId().equals(authenticatedUserId)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body("You can only save messages where you are the sender or receiver");
                }
                System.out.println("Saving bot message with original sender ID");
            } else {

                message.setSenderId(authenticatedUserId);
                System.out.println("Saving user message");
            }

            message.setTimestamp(LocalDateTime.now());
            message.setRead(false);
            Chat savedMessage = chatService.saveMessage(message);
            System.out.println("User message saved with ID: " + savedMessage.getId());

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
            Long authenticatedUserId = SecurityUtils.getAuthenticatedUserId(auth);

            System.out.println("Saving bot message - bot: " + message.getSenderId() + " to user: " + message.getReceiverId());
            System.out.println("Authenticated user: " + authenticatedUserId);
            System.out.println("Bot message content: " + message.getContent());

            if (!message.getReceiverId().equals(authenticatedUserId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You can only receive bot messages for yourself");
            }

            message.setTimestamp(LocalDateTime.now());
            message.setRead(false);
            Chat savedMessage = chatService.saveMessage(message);
            System.out.println("Bot message saved with ID: " + savedMessage.getId());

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

            Long botId = bot.getId();
            
            Profile botProfile = profileRepository.findById(botId)
                .orElseThrow(() -> new RuntimeException("Bot profile not found"));

            return ResponseEntity.ok(Map.of(
                "id", bot.getId(),
                "username", bot.getUsername(),
                "profilePictureUrl", botProfile.getProfilePictureUrl(),
                "aboutMe", botProfile.getAboutMe()
            ));
        } catch (Exception e) {
            System.err.println("Error getting bot info: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error getting bot info: " + e.getMessage());
        }
    }
} 