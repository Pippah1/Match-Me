package com.pandad.match_me.websocket;

import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.JwtService;
import com.pandad.match_me.websocket.StompPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            // Authenticate using JWT from STOMP CONNECT headers
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                try {
                    String email = jwtService.extractEmail(token);
                    if (email != null && jwtService.isTokenValid(token)) {
                        User user = userRepository.findByEmail(email);
                        if (user != null) {
                            String userId = user.getId().toString();
                            accessor.setUser(new StompPrincipal(userId));
                            System.out.println("WebSocket STOMP authenticated for user: " + userId);
                        }
                    }
                } catch (Exception e) {
                    System.err.println("WebSocket authentication failed: " + e.getMessage());
                }
            } else {
                System.err.println("No Bearer token found in STOMP CONNECT headers");
            }
        }

        return message;
    }
}
