package com.pandad.match_me.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.pandad.match_me.dto.RespondDTO;
import com.pandad.match_me.models.Connections;
import com.pandad.match_me.models.User;
import com.pandad.match_me.services.ConnectionsService;

@RestController
@RequestMapping("/connections")
public class ConnectionsController {
    @Autowired
    private ConnectionsService service;

    private Long getAuthenticatedUserId(Authentication auth) { 
        Object principal = auth.getPrincipal();
        User authenticatedUser = (User) principal;

        if (auth == null || !auth.isAuthenticated() && !(principal instanceof User)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        return authenticatedUser.getId();
    }

    @PostMapping("/request/{id}")
    public ResponseEntity<?> sendRequest(@PathVariable("id") Long receiverId, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);
        
        boolean success = service.createConnection(userId, receiverId);
        return ResponseEntity.ok(success ? "Request sent" : "Already requested");
    }

    @PostMapping("/dismiss/{id}")
    public ResponseEntity<?> dismissUser(@PathVariable("id") Long dismissedUserId, Authentication auth) {
        Long userId = getAuthenticatedUserId(auth);
    
        boolean success = service.dismissUser(userId, dismissedUserId);
        return ResponseEntity.ok(success ? "User dismissed" : "Failed to dismiss user");
    }

    @PostMapping("/respond")
    public ResponseEntity<?> respondToRequest(@RequestBody RespondDTO response, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        boolean success = service.respondToRequest(response.getRequestId(), response.getAccept());
        return ResponseEntity.ok(success ? "Response saved" : "Failed to save response");
    }

    @GetMapping("requests")
    public ResponseEntity<?> getRequests(@RequestParam Long receiverId, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        List<Connections> requests = service.getRequests(receiverId);
        return ResponseEntity.ok().body(requests);
    }

    @GetMapping
    public ResponseEntity<?> getConnections(@RequestParam Long requesterId, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        List<Connections> connections = service.getRequests(requesterId);
        return ResponseEntity.ok().body(connections);
    }

    @PostMapping("/disconnect")
    public ResponseEntity<?> disconnect(@RequestParam Long requesterId, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Object principal = auth.getPrincipal();
        if (!(principal instanceof User)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden");
        }

        boolean success = service.unAddConnection(requesterId);
        return ResponseEntity.ok(success ? "Disconnected" : "Failed to disconnect user");
    }
}