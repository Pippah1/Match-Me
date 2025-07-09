package com.pandad.match_me.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pandad.match_me.models.Connections;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.RequestStatus;

public interface ConnectionsRepository extends JpaRepository<Connections, Long> {
    Optional<Connections> findByRequesterAndReceiver(User requester, User receiver);

    Optional<Connections> findByRequesterAndReceiverAndStatus(User requester, User receiver, RequestStatus status);

    List<Connections>  findByReceiverAndStatus(User receiver, RequestStatus status);

    List<Connections>  findByRequesterAndStatus(User receiver, RequestStatus status);

    List<Connections> findByRequesterAndStatusOrReceiverAndStatus(User requester, RequestStatus status1, User receiver, RequestStatus status2);
}

//Check if a request already exists
//
//Get all pending requests for a user
//
//Get all accepted connections