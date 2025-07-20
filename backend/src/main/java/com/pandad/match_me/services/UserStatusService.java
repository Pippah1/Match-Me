package com.pandad.match_me.services;

import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.Role;
import com.pandad.match_me.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UserStatusService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void setUserOnline(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setOnline(true);
            userRepository.save(user);
            
            // Broadcast status update
            Map<String, Object> statusUpdate = new HashMap<>();
            statusUpdate.put("userId", userId);
            statusUpdate.put("isOnline", true);
            statusUpdate.put("lastSeen", null);
            
            messagingTemplate.convertAndSend("/topic/status/" + userId, statusUpdate);
        }
    }

    public void setUserOffline(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            
            // Never set bots as offline
            if (user.getRole() == Role.BOT) {
                System.out.println("Attempted to set bot " + user.getUsername() + " offline, but bots should always stay online");
                return;
            }
            
            user.setOnline(false); // This will also set lastSeen
            userRepository.save(user);
            
            // Broadcast status update
            Map<String, Object> statusUpdate = new HashMap<>();
            statusUpdate.put("userId", userId);
            statusUpdate.put("isOnline", false);
            statusUpdate.put("lastSeen", user.getLastSeen().toString());
            
            messagingTemplate.convertAndSend("/topic/status/" + userId, statusUpdate);
        }
    }

    public boolean isUserOnline(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        return userOpt.map(User::isOnline).orElse(false);
    }

    public LocalDateTime getUserLastSeen(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        return userOpt.map(User::getLastSeen).orElse(null);
    }

    /**
     * Ensures all bots remain online. This method runs every 5 minutes to
     * make sure bots don't accidentally get marked as offline.
     */
    @Scheduled(fixedRate = 300000) // Run every 5 minutes (300,000 ms)
    public void keepBotsOnline() {
        try {
            List<User> bots = userRepository.findByRole(Role.BOT);
            
            for (User bot : bots) {
                if (!bot.isOnline()) {
                    bot.setOnline(true);
                    userRepository.save(bot);
                    System.out.println("Set bot " + bot.getUsername() + " as online");
                }
            }
        } catch (Exception e) {
            System.err.println("Error in keepBotsOnline scheduled task: " + e.getMessage());
        }
    }

    /**
     * Manually ensures all bots are online. Can be called at application startup
     * or when needed.
     */
    public void ensureAllBotsOnline() {
        try {
            List<User> bots = userRepository.findByRole(Role.BOT);
            
            int updated = 0;
            for (User bot : bots) {
                if (!bot.isOnline()) {
                    bot.setOnline(true);
                    userRepository.save(bot);
                    updated++;
                }
            }
            
            System.out.println("Ensured " + bots.size() + " bots are online (updated " + updated + " bots)");
        } catch (Exception e) {
            System.err.println("Error ensuring bots are online: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
