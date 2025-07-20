package com.pandad.match_me.websocket;

import com.pandad.match_me.services.UserStatusService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.util.Map;

@Component
public class WebSocketEventListener {
    
    @Autowired
    private UserStatusService userStatusService;

    @EventListener
    public void handleWebSocketConnectListener(SessionConnectedEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
        
        if (sessionAttributes != null) {
            String userId = (String) sessionAttributes.get("userId");
            
            if (userId != null) {
                try {
                    Long userIdLong = Long.parseLong(userId);
                    userStatusService.setUserOnline(userIdLong);
                    System.out.println("User " + userIdLong + " connected via WebSocket");
                } catch (NumberFormatException e) {
                    System.err.println("Invalid userId format: " + userId);
                }
            }
        }
    }

    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
        
        if (sessionAttributes != null) {
            String userId = (String) sessionAttributes.get("userId");
            
            if (userId != null) {
                try {
                    Long userIdLong = Long.parseLong(userId);
                    userStatusService.setUserOffline(userIdLong);
                    System.out.println("User " + userIdLong + " disconnected from WebSocket");
                } catch (NumberFormatException e) {
                    System.err.println("Invalid userId format: " + userId);
                }
            }
        }
    }
}