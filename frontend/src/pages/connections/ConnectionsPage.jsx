import { useEffect, useState } from "react";
import Header from "../../components/header/Header";
import { disconnectConnection, getConnections, getRequests, getSentRequests, requestCancel, respondToRequest } from "../../services/connectionsService";
import { fetchOtherUser, fetchOtherUserBio, fetchOtherUserProfile } from "../../services/userService";

const ConnectionsPage = () => {
    const [connectionsError, setConnectionsError] = useState("");
    const [requestsError, setRequestsError] = useState("");
    const [sentRequestsError, setSentRequestsError] = useState("");
    const [users, setUsers] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [sentUsers, setSentUsers] = useState([]);
    const [infoMessages, setInfoMessages] = useState({});

    const fetchUsersWithBios = async (ids) => {
        const userPromises = ids.map(async (id) => {
            const userRes = await fetchOtherUser(id);
            const bioRes = await fetchOtherUserBio(id);
            const profileRes = await fetchOtherUserProfile(id);
            return { id, account: userRes, bio: bioRes.bio, profile: profileRes };
        });
        return await Promise.all(userPromises);
    };

    const disconnect = async(id) => {
        try {
            const response = await disconnectConnection(id);
            setInfoMessages(prev => ({
                ...prev,
                [id]: response.data
            }));
        } catch (error) {
            console.error("Failed to respond to request: ", error);
            setConnectionsError("Failed to respond to request");
        }
    }

    const connectionResponse = async (requesterId, accept) => {
        try {
            const response = await respondToRequest(requesterId, accept);
            setInfoMessages(prev => ({
                ...prev,
                [requesterId]: response.data
            }));
        } catch (error) {
            console.error("Failed to respond to request: ", error);
            setRequestsError("Failed to respond to request");
        }
    }

    const cancelRequest = async (receiverId) => {
        try {
            const response = await requestCancel(receiverId);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: response.data
            }));
        } catch (error) {
            console.error("Failed to cancel request: ", error);
            setSentRequestsError("Failed to cancel request");
        }
    }

    const UserCard = ({ user, actions, infoMessage }) => (
      <div className="user-card">
        <h2>{user.account.username}</h2>
        <img
          src={user.account.profilePic}
          alt={`${user.account.username}'s profile`}
          style={{ width: 60, height: 60, borderRadius: "50%", cursor: "pointer" }}
        />
        <p>Age: {user.bio.age}</p>
        <p>Gender: {user.bio.gender.toLowerCase()}</p>
        <p>Languages: {user.bio.languages.join(", ").toLowerCase()}</p>
        <p>Interests: {user.bio.interests.join(", ").toLowerCase()}</p>
        <p>County: {user.bio.county.charAt(0).toUpperCase() + user.bio.county.slice(1).toLowerCase()}</p>

        <p>About me: {user.profile.aboutMe}</p>

        <div className="user-actions">
          {actions}
        </div>

        {infoMessage && (
          <p className="info-message">{infoMessage}</p>
        )}
      </div>
    );


    useEffect(() => {
        const findConnections = async () => {
            try {
                const ids = await getConnections();
                console.log("from where", ids);

                const usersData = await fetchUsersWithBios(ids);

                console.log("Fetched users data:", usersData);
                setUsers(usersData);
            } catch (error) {
                console.error("Fetching connections failed: ", error);
                setConnectionsError("Failed to fetch connections");
            }
        }

        findConnections();
    }, [])

    useEffect(() => {
        const findRequests = async () => {
            try {
                const ids = await getRequests();
                console.log("from somewhere else", ids);

                const usersData = await fetchUsersWithBios(ids);

                console.log("Fetched users data:", usersData);
                setPendingUsers(usersData);
            } catch (error) {
                console.error("Fetching requests failed: ", error);
                setRequestsError("Failed to fetch requests");
            }
        }

        findRequests();
    }, [])

    useEffect(() => {
        const findSentRequests = async () => {
            try {
                const ids = await getSentRequests();
                console.log("from the third place", ids);

                const usersData = await fetchUsersWithBios(ids);

                console.log("Fetched users data:", usersData);
                setSentUsers(usersData);
            } catch (error) {
                console.error("Fetching sent requests failed: ", error);
                setSentRequestsError("Failed to fetch sent requests");
            }
        }

        findSentRequests();
    }, [])

    return (
        <div>
            <Header></Header>

            <section>
              <h1>Connections</h1>
              {connectionsError && <p>{connectionsError}</p>}
              {users.length > 0 ? (
                users.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    actions={
                      <>
                        <button >Chat</button>
                        <button onClick={() => disconnect(user.id)}>Disconnect</button>
                      </>
                    }
                    infoMessage={infoMessages[user.id]}
                  />
                ))
              ) : (
                <p>No connections yet.</p>
              )}
            </section>
          
            <section>
              <h1>Pending requests</h1>
              {requestsError && <p>{requestsError}</p>}
              {pendingUsers.length > 0 ? (
                pendingUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    actions={
                      <>
                        <button onClick={() => connectionResponse(user.id, true)}>Accept</button>
                        <button onClick={() => connectionResponse(user.id, false)}>Decline</button>
                      </>
                    }
                    infoMessage={infoMessages[user.id]}
                  />
                ))
              ) : (
                <p>No pending requests.</p>
              )}
            </section>
          
            <section>
              <h1>Sent requests</h1>
              {sentRequestsError && <p>{sentRequestsError}</p>}
              {sentUsers.length > 0 ? (
                sentUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    actions={<button onClick={() => cancelRequest(user.id)}>Cancel Request</button>}
                    infoMessage={infoMessages[user.id]}
                  />
                ))
              ) : (
                <p>No sent requests.</p>
              )}
            </section>

        </div>
    );
}

export default ConnectionsPage;