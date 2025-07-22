package com.pandad.match_me.websocket;

import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;
import com.pandad.match_me.services.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import java.util.Map;

@Component
public class WebSocketHandshakeInterceptor implements HandshakeInterceptor {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Override
    public boolean beforeHandshake(@NonNull ServerHttpRequest request, @NonNull ServerHttpResponse response,
                                   @NonNull WebSocketHandler wsHandler, @NonNull Map<String, Object> attributes) throws Exception {
        
        // Extract token from query parameters
        String query = request.getURI().getQuery();
        if (query != null) {
            String[] params = query.split("&");
            for (String param : params) {
                if (param.startsWith("token=")) {
                    String token = param.substring(6); // Remove "token="
                    try {
                        String email = jwtService.extractEmail(token);
                        if (email != null && jwtService.isTokenValid(token)) {
                            User user = userRepository.findByEmail(email);
                            if (user != null) {
                                attributes.put("userId", user.getId().toString());
                                System.out.println("WebSocket handshake authenticated for user: " + user.getId());
                                return true;
                            }
                        }
                    } catch (Exception e) {
                        System.err.println("WebSocket handshake authentication failed: " + e.getMessage());
                    }
                    break;
                }
            }
        }
        
        System.err.println("WebSocket handshake failed - no valid token");
        return true; // Allow connection but without authentication
    }

    @Override
    public void afterHandshake(@NonNull ServerHttpRequest request, @NonNull ServerHttpResponse response,
                               @NonNull WebSocketHandler wsHandler, @Nullable Exception exception) {
        // Nothing to do after handshake
    }
}
