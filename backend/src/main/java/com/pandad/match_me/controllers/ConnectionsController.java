package com.pandad.match_me.controllers;

import com.pandad.match_me.dto.IdDTO;
import com.pandad.match_me.service.ConnectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class ConnectionsController {

    private final ConnectionService connectionService;

    @Autowired
    public ConnectionsController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @GetMapping
    public ResponseEntity<List<IdDTO>> getConnections(@AuthenticationPrincipal Long userId) {
        return ResponseEntity.ok(connectionService.getConnections(userId));
    }
    
    @PostMapping
    public ResponseEntity<IdDTO> createConnection(@AuthenticationPrincipal Long userId, @RequestBody IdDTO targetUser) {
        return ResponseEntity.ok(connectionService.createConnection(userId, targetUser.getId()));
    }
}
