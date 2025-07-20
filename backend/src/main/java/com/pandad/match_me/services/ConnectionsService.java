package com.pandad.match_me.services;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.dto.ConnectionResultDTO;
import com.pandad.match_me.models.Chat;
import com.pandad.match_me.models.Connections;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.RequestStatus;
import com.pandad.match_me.models.enums.Role;
import com.pandad.match_me.repositories.ChatRepository;
import com.pandad.match_me.repositories.ConnectionsRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class ConnectionsService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private ConnectionsRepository connectionsRepo;

    @Autowired
    private ChatRepository chatRepo;

    private static final List<String> BOT_GREETING_MESSAGES = Arrays.asList(
        "Hey there! 👋 Thanks for connecting with me!",
        "Hi! 🤖 I'm excited to chat with you!",
        "Hello! Nice to meet you! How's your day going?",
        "Hey! 😊 Thanks for the match! What brings you here?",
        "Hi there! I'd love to get to know you better!",
        "Hello! 🌟 Great to connect with you!"
    );

    public boolean createConnection(Long requesterId, Long receiverId) {
        ConnectionResultDTO result = createConnectionDetailed(requesterId, receiverId);
        return result.isSuccess();
    }

    public ConnectionResultDTO createConnectionDetailed(Long requesterId, Long receiverId) {
        if (requesterId.equals(receiverId)) {
            return new ConnectionResultDTO(false, "Cannot connect to yourself", false, false);
        }

        User requester = userRepo.findById(requesterId).orElseThrow();
        User receiver = userRepo.findById(receiverId).orElseThrow();

        if (connectionsRepo.findByRequesterAndReceiver(requester, receiver).isPresent()) {
            return new ConnectionResultDTO(false, "Already requested", false, receiver.getRole() == Role.BOT);
        }

        Connections request = new Connections();
        request.setRequester(requester);
        request.setReceiver(receiver);
        
        // If receiver is a bot, automatically accept the connection
        if (receiver.getRole() == Role.BOT) {
            request.setStatus(RequestStatus.ACCEPTED);
            connectionsRepo.save(request);
            
            // Send a greeting message from the bot
            sendBotGreeting(receiver.getId(), requester.getId());
            
            return new ConnectionResultDTO(true, "Connected with bot immediately!", true, true);
        } else {
            request.setStatus(RequestStatus.PENDING);
            connectionsRepo.save(request);
            return new ConnectionResultDTO(true, "Request sent", false, false);
        }
    }

    public boolean dismissUser(Long requesterId, Long receiverId) {
        if (requesterId.equals(receiverId)) return false;

        User requester = userRepo.findById(requesterId).orElseThrow();
        User receiver = userRepo.findById(receiverId).orElseThrow();

        if (connectionsRepo.findByRequesterAndReceiver(requester, receiver).isPresent()) return false;

        Connections request = new Connections();
        request.setRequester(requester);
        request.setReceiver(receiver);
        request.setStatus(RequestStatus.DISMISSED);

        connectionsRepo.save(request);
        return true;
    }

    public boolean respondToRequest(Long requesterId, Long receiverId, boolean accept) {
        User user1 = userRepo.findById(requesterId).orElseThrow();
        User user2 = userRepo.findById(receiverId).orElseThrow();
        Optional<Connections> request = connectionsRepo.findByRequesterAndReceiverAndStatus(user1, user2, RequestStatus.PENDING);

        if (request.isPresent()) {
            Connections connection = request.get();
            connection.setStatus(accept ? RequestStatus.ACCEPTED : RequestStatus.DISMISSED);
            connectionsRepo.save(connection);
            return true;
        } else {
            return false;
        }
    }

    public List<Long> getIncomingRequests(Long requesterId) {
        User user = userRepo.findById(requesterId).orElseThrow();

        List<Connections> requests = connectionsRepo.findByReceiverAndStatus(user, RequestStatus.PENDING);

        List<Long> requestedUserIds = requests.stream()
        .map(request -> {
            return request.getRequester().getId();
        })
        .collect(Collectors.toList());

        return requestedUserIds;
    }

    public List<Long> getSentRequests(Long requesterId) {
        User user = userRepo.findById(requesterId).orElseThrow();

        List<Connections> sentRequests = connectionsRepo.findByRequesterAndStatus(user, RequestStatus.PENDING);

        List<Long> sentUserIds = sentRequests.stream()
        .map(request -> {
            return request.getReceiver().getId();
        })
        .collect(Collectors.toList());

        return sentUserIds;
    }

    public List<Long> getConnections(Long requesterId) {
        User user = userRepo.findById(requesterId).orElseThrow();

        List<Connections> connections = connectionsRepo.findByRequesterAndStatusOrReceiverAndStatus(user, RequestStatus.ACCEPTED, user, RequestStatus.ACCEPTED);

        List<Long> connectedUserIds = connections.stream()
        .map(connection -> {
            if (connection.getRequester().getId().equals(requesterId)) {
                return connection.getReceiver().getId();
            } else {
                return connection.getRequester().getId();
            }
        })
        .collect(Collectors.toList());

        return connectedUserIds;
    }

    public boolean deleteRequest(Long userId, Long receiverId) {
        User user1 = userRepo.findById(userId).orElseThrow();
        User user2 = userRepo.findById(receiverId).orElseThrow();

        Optional<Connections> request = connectionsRepo.findByRequesterAndReceiver(user1, user2);

        if (request.isPresent()) {
            connectionsRepo.delete(request.get());
            return true;
        } else {
            return false;
        }
    }

    public boolean unAddConnection(Long id, Long userId) {
        User user1 = userRepo.findById(id).orElseThrow();
        User user2 = userRepo.findById(userId).orElseThrow();

        Optional<Connections> request = connectionsRepo.findAcceptedConnectionBetween(user1, user2);

        if (request.isPresent()) {
            connectionsRepo.delete(request.get());
            return true;
        } else {
            return false;
        }
    }

    public boolean hasConnectionRequestBetween(Long userId1, Long userId2) {
        User user1 = userRepo.findById(userId1).orElseThrow();
        User user2 = userRepo.findById(userId2).orElseThrow();

        return connectionsRepo.findByRequesterAndReceiverAndStatus(user1, user2, RequestStatus.PENDING).isPresent()
                || connectionsRepo.findByRequesterAndReceiverAndStatus(user2, user1, RequestStatus.PENDING).isPresent();
    }

    public boolean areConnected(Long userId1, Long userId2) {
        User user1 = userRepo.findById(userId1).orElseThrow();
        User user2 = userRepo.findById(userId2).orElseThrow();

        return connectionsRepo.findByRequesterAndReceiverAndStatus(user1, user2, RequestStatus.ACCEPTED).isPresent()
                || connectionsRepo.findByRequesterAndReceiverAndStatus(user2, user1, RequestStatus.ACCEPTED).isPresent();
    }

    private void sendBotGreeting(Long botId, Long userId) {
        Random random = new Random();
        String greetingMessage = BOT_GREETING_MESSAGES.get(random.nextInt(BOT_GREETING_MESSAGES.size()));
        
        Chat botGreeting = new Chat();
        botGreeting.setSenderId(botId);
        botGreeting.setReceiverId(userId);
        botGreeting.setContent(greetingMessage);
        botGreeting.setTimestamp(LocalDateTime.now());
        
        chatRepo.save(botGreeting);
    }
}

//Create connection(done)

//Respond to a request(done)

//Get pending requests(done)

//Get connections(done)

//Disconnect connection