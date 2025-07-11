package com.pandad.match_me.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pandad.match_me.models.Connections;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.RequestStatus;

public interface ConnectionsRepository extends JpaRepository<Connections, Long> {
    Optional<Connections> findByRequesterAndReceiver(User requester, User receiver);

    Optional<Connections> findByRequesterAndReceiverAndStatus(User requester, User receiver, RequestStatus status);

    List<Connections>  findByReceiverAndStatus(User receiver, RequestStatus status);

    List<Connections>  findByRequesterAndStatus(User receiver, RequestStatus status);

    List<Connections> findByRequesterAndStatusOrReceiverAndStatus(User requester, RequestStatus status1, User receiver, RequestStatus status2);

    @Query("SELECT CASE WHEN c.requester.id = :userId THEN c.receiver.id ELSE c.requester.id END " +
       "FROM Connections c " +
       "WHERE c.requester.id = :userId OR c.receiver.id = :userId")
    List<Long> findAllConnectedUserIds(@Param("userId") Long userId);

    @Query("SELECT c FROM Connections c WHERE ((c.requester = :user1 AND c.receiver = :user2) OR (c.requester = :user2 AND c.receiver = :user1)) AND c.status = 'ACCEPTED'")
    Optional<Connections> findAcceptedConnectionBetween(@Param("user1") User user1, @Param("user2") User user2);
}

//Check if a request already exists
//
//Get all pending requests for a user
//
//Get all accepted connections