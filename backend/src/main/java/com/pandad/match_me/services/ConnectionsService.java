package com.pandad.match_me.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pandad.match_me.models.Connections;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.RequestStatus;
import com.pandad.match_me.repositories.ConnectionsRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class ConnectionsService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private ConnectionsRepository connectionsRepo;

    public boolean createConnection(Long requesterId, Long receiverId) {
        if (requesterId.equals(receiverId)) return false;

        User requester = userRepo.findById(receiverId).orElseThrow();
        User receiver = userRepo.findById(receiverId).orElseThrow();

        if (connectionsRepo.findByRequesterAndReceiver(requester, receiver).isPresent()) return false;

        Connections request = new Connections();
        request.setRequester(requester);
        request.setReceiver(receiver);
        request.setStatus(RequestStatus.PENDING);

        connectionsRepo.save(request);
        return true;
    }

    public boolean respondToRequest(Long requestId, boolean accept) {
        Connections request = connectionsRepo.findById(requestId).orElseThrow();
        request.setStatus(accept ? RequestStatus.ACCEPTED : RequestStatus.DISMISSED);

        connectionsRepo.save(request);

        return true;
    }

    public List<Connections> getRequests(Long receiverId) {
        User receiver = userRepo.findById(receiverId).orElseThrow();

        List<Connections> requests = connectionsRepo.findByReceiverAndStatus(receiver, RequestStatus.PENDING);

        return requests;
    }

    public List<Connections> getConnections(Long requesterId) {
        User user = userRepo.findById(requesterId).orElseThrow();

        List<Connections> connections = connectionsRepo.findByRequesterOrReceiverAndStatus(user, user, RequestStatus.ACCEPTED);

        return connections;
    }

    public boolean unAddConnection(Long requestId) {
        Connections request = connectionsRepo.findById(requestId).orElseThrow();
        request.setStatus(RequestStatus.DISMISSED);

        connectionsRepo.save(request);

        return true;
    }
}

//Create connection(done)

//Respond to a request(done)

//Get pending requests(done)

//Get connections(done)

//Disconnect connection