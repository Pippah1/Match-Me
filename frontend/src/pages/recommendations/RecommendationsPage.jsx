import { useState } from "react";
import Header from "../../components/header/Header";
import { useAuth } from "../../contexts/AuthContext";
import { fetchOtherUser, fetchOtherUserBio, fetchOtherUserProfile, fetchRecommendations } from "../../services/userService";
import { dismissRecommendation, sendRequest } from "../../services/connectionsService";

const RecommendationsPage = () => {
    const [error, setError] = useState("");
    const [infoMessages, setInfoMessages] = useState({});
    const [users, setUsers] = useState([]);

    const findRecommendations = async () => {
        try {
            const ids = await fetchRecommendations();

            if (!ids || ids.length === 0) {
                setError("No more recommendations left.");
            } else {
                setError("");

                const userPromises = ids.map(async (id) => {
                    const userRes = await fetchOtherUser(id);
                    const bioRes = await fetchOtherUserBio(id);
                    const profileRes = await fetchOtherUserProfile(id);

                    return {
                        id: id,
                        account: userRes,
                        bio: bioRes.bio,
                        profile: profileRes
                    }               
                });

                const usersData = await Promise.all(userPromises);

                console.log("Fetched users data:", usersData);
                setUsers(usersData);
            }
        } catch (error) {
            console.error("Fetching recommendations failed: " + error);
            if (error.response && error.response.data) {
                setError("Failed to fetch recommendations: " + error.response.data + ". If preferences are incomplete then go to /complete-preferences.");
            } else {
                setError("Failed to fetch recommendations: " + error.message);
            }
        }
    }

    const connectionRequest = async (receiverId) => {
        try {
            const response = await sendRequest(receiverId);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: response
            }));
        } catch (error) {
            console.error("Sending connection request failed: " + error);
            if (error.response && error.response.data) {
                setError("Failed to send connection request: " + error.response.data);
            } else {
                setError("Failed to send connection request: " + error.message);
            }
        }
    }

    const connectionDismissed = async (receiverId) => {
        try {
            const response = await dismissRecommendation(receiverId);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: response
            }));
        } catch (error) {
            console.error("Dismissing recommendation failed: ", error);
            if (error.response && error.response.data) {
                setError("Dismissing recommendation failed: " + error.response.data);
            } else {
                setError("Dismissing recommendation failed: " + error.message);
            }
        }
    }

    return (
        <>
            <Header></Header>
            {error && <p style={{ color: "red" }}>{error}</p>}
            {users.length > 0 ? (
                users.map((user) => (
                    <div key={user.id}>
                        <div>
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
                        </div>

                        <button onClick={() => connectionRequest(user.id)}>Connect</button>
                        <button onClick={() => connectionDismissed(user.id)}>Dismiss</button>
                        {infoMessages[user.id] && (
                            <p style={{ color: "red" }}>{infoMessages[user.id]}</p>
                        )}
                    </div>
                    
                ))
            ) : (
                <p>No recommendations yet.</p>
            )}

            <button onClick={findRecommendations}>Find recommendations</button>
        </>
    )
}

export default RecommendationsPage;