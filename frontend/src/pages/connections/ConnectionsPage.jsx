import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { getConnections, getRequests, getSentRequests } from "../../services/connectionsService";
import { fetchOtherUser, fetchOtherUserBio } from "../../services/userService";


const ConnectionsPage = () => {
    const [connectionsError, setConnectionsError] = useState("");
    const [requestsError, setRequestsError] = useState("");
    const [sentRequestsError, setSentRequestsError] = useState("");
    const [users, setUsers] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [sentUsers, setSentUsers] = useState([]);

    useEffect(() => {
        const findConnections = async () => {
            try {
                const ids = await getConnections();
                console.log("from where", ids);

                const userPromises = ids.map(async (id) => {
                    const userRes = await fetchOtherUser(id);
                
                    const bioRes = await fetchOtherUserBio(id);
                
                    return {
                        id: id,
                        account: userRes,
                        bio: bioRes
                    }               
                });

                const usersData = await Promise.all(userPromises);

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

                const userPromises = ids.map(async (id) => {
                    const userRes = await fetchOtherUser(id);
                
                    const bioRes = await fetchOtherUserBio(id);
                
                    return {
                        id: id,
                        account: userRes,
                        bio: bioRes
                    }               
                });

                const usersData = await Promise.all(userPromises);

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

                const userPromises = ids.map(async (id) => {
                    const userRes = await fetchOtherUser(id);
                
                    const bioRes = await fetchOtherUserBio(id);
                
                    return {
                        id: id,
                        account: userRes,
                        bio: bioRes
                    }               
                });

                const usersData = await Promise.all(userPromises);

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
            {connectionsError && <p>{connectionsError}</p>}
            {requestsError && <p>{requestsError}</p>}
            {sentRequestsError && <p>{sentRequestsError}</p>}

            <h1>Connections</h1>

            {users.length > 0 ? (
                users.map((user) => (

                <div key={user.id}>
                    <div>
                        <h2>{user.account.username}</h2>
                        <p>Age: {user.bio.age}</p>
                        <p>Gender: {user.bio.gender}</p>
                        <p>Languages: {user.bio.languages.join(", ")}</p>
                        <p>Interests: {user.bio.interests.join(", ")}</p>
                        <p>County: {user.bio.county}</p>
                    </div>

                    <button>Chat</button>
                    <button>Disconnect</button>
                </div>
                    
                ))
            ) : (
                <p>No connections yet.</p>
            )}

            <h1>Pending requests</h1>

            {pendingUsers.length > 0 ? (
                pendingUsers.map((user) => (

                <div key={user.id}>
                    <div>
                        <h2>{user.account.username}</h2>
                        <p>Age: {user.bio.age}</p>
                        <p>Gender: {user.bio.gender}</p>
                        <p>Languages: {user.bio.languages.join(", ")}</p>
                        <p>Interests: {user.bio.interests.join(", ")}</p>
                        <p>County: {user.bio.county}</p>
                    </div>

                    <button>Accept</button>
                    <button>Decline</button>

                </div>
                    
                ))
            ) : (
                <p>No pending requests.</p>
            )}

            <h1>Sent requests</h1>

            {sentUsers.length > 0 ? (
                sentUsers.map((user) => (

                <div key={user.id}>
                    <div>
                        <h2>{user.account.username}</h2>
                        <p>Age: {user.bio.age}</p>
                        <p>Gender: {user.bio.gender}</p>
                        <p>Languages: {user.bio.languages.join(", ")}</p>
                        <p>Interests: {user.bio.interests.join(", ")}</p>
                        <p>County: {user.bio.county}</p>
                    </div>

                    <button>Cancel Request</button>
                </div>
                    
                ))
            ) : (
                <p>No sent requests.</p>
            )}

        </div>
    );
}

export default ConnectionsPage;