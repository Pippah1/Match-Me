package com.pandad.match_me.services;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.pandad.match_me.models.Chat;
import com.pandad.match_me.repositories.ChatRepository;

@Service
public class ChatService {

    @Autowired
    private ChatRepository chatRepository;

    public Chat saveMessage(Chat message) {
        if (message.getTimestamp() == null) {
            message.setTimestamp(LocalDateTime.now());
        }

        System.out.println("ChatService: Saving message from " + message.getSenderId() + 
                          " to " + message.getReceiverId() + ": " + message.getContent());

        Chat savedMessage = chatRepository.save(message);

        System.out.println("ChatService: Message saved with ID " + savedMessage.getId());

        if (savedMessage.getId() != null) {
            Chat verifyMessage = chatRepository.findById(savedMessage.getId()).orElse(null);
            if (verifyMessage != null) {
                System.out.println("ChatService: Message verification successful - message exists in database");
            } else {
                System.err.println("ChatService: WARNING - Message save verification failed!");
            }
        }

        return savedMessage;
    }

    public Page<Chat> getChatHistory(Long userId1, Long userId2, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());
        Page<Chat> messages = chatRepository.findChatHistoryBetweenUsers(userId1, userId2, pageable);

        return messages;
    }

    public long getTotalMessageCount() {
        long count = chatRepository.count();
        System.out.println("ChatService: Total messages in database: " + count);
        return count;
    }

    public List<Chat> getAllMessages() {
        List<Chat> allMessages = chatRepository.findAll();
        System.out.println("ChatService: Retrieved all " + allMessages.size() + " messages from database");
        return allMessages;
    }
}
