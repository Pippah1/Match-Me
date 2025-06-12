package com.pandad.match_me.service;

import com.pandad.match_me.dto.IdDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ConnectionService {
    
    // In-memory storage of connections (would be a database in a real app)
    private final Map<Long, List<Long>> userConnections = new ConcurrentHashMap<>();
    
    // In a real application, this would query a database table of connections/matches
    public List<IdDTO> getConnections(Long userId) {
        // Check in-memory storage first
        if (userConnections.containsKey(userId)) {
            List<IdDTO> connections = new ArrayList<>();
            for (Long connectionId : userConnections.get(userId)) {
                connections.add(new IdDTO(connectionId));
            }
            return connections;
        }
        
        // Mock implementation for testing - in a real app, this would come from a database
        List<IdDTO> connections = new ArrayList<>();
        
        // Generate some dummy IDs based on the user ID
        if (userId != null) {
            long seed = userId * 10;
            for (int i = 1; i <= 5; i++) {
                connections.add(new IdDTO(seed + i));
            }
            
            // Store in memory for future requests
            List<Long> connectionIds = new ArrayList<>();
            for (IdDTO connection : connections) {
                connectionIds.add(connection.getId());
            }
            userConnections.put(userId, connectionIds);
        }
        
        return connections;
    }
    
    // Create a new connection (match) between two users
    public IdDTO createConnection(Long userId, Long targetUserId) {
        if (userId == null || targetUserId == null) {
            throw new IllegalArgumentException("User IDs cannot be null");
        }
        
        // Add the connection to the first user's list
        userConnections.computeIfAbsent(userId, k -> new ArrayList<>()).add(targetUserId);
        
        // In a real app, we would also check if target user has already liked this user
        // and create a mutual match if that's the case
        
        return new IdDTO(targetUserId);
    }
}
