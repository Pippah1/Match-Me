package com.pandad.match_me.controllers;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.pandad.match_me.dto.TypingIndicator;
import com.pandad.match_me.models.Chat;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.ChatRepository;

@RestController
public class ChatController {
    private final SimpMessagingTemplate messagingTemplate;

    public ChatController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @Autowired
    private ChatRepository chatRepo;

    private Long getAuthenticatedUserId(Authentication auth) { 
        Object principal = auth.getPrincipal();
        User authenticatedUser = (User) principal;

        if (auth == null || !auth.isAuthenticated() && !(principal instanceof User)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        return authenticatedUser.getId();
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
}