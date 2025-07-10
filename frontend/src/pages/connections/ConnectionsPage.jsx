import { useEffect, useState } from "react";
import Header from "../../components/header/Header";
import { getConnections, getRequests, getSentRequests } from "../../services/connectionsService";
import { fetchOtherUser, fetchOtherUserBio } from "../../services/userService";

const ConnectionsPage = () => {
    const [connectionsError, setConnectionsError] = useState("");
    const [requestsError, setRequestsError] = useState("");
    const [sentRequestsError, setSentRequestsError] = useState("");
    const [users, setUsers] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [sentUsers, setSentUsers] = useState([]);

    const fetchUsersWithBios = async (ids) => {
        const userPromises = ids.map(async (id) => {
            const userRes = await fetchOtherUser(id);
            const bioRes = await fetchOtherUserBio(id);
            return { id, account: userRes, bio: bioRes };
        });
        return await Promise.all(userPromises);
    };

    const UserCard = ({ user, actions }) => (
      <div className="user-card">
        <h2>{user.account.username}</h2>
        <p>Age: {user.bio.age}</p>
        <p>Gender: {user.bio.gender}</p>
        <p>Languages: {user.bio.languages.join(", ")}</p>
        <p>Interests: {user.bio.interests.join(", ")}</p>
        <p>County: {user.bio.county}</p>

        <div className="user-actions">
          {actions}
        </div>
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
                        <button onClick={() => setChatUser(user)}>Chat</button>
                        <button>Disconnect</button>
                      </>
                    }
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
                        <button>Accept</button>
                        <button>Decline</button>
                      </>
                    }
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
                    actions={<button>Cancel Request</button>}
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