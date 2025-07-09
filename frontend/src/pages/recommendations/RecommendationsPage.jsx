import { useState } from "react";
import Header from "../../components/Header";
import { useAuth } from "../../contexts/AuthContext";
import { fetchOtherUser, fetchOtherUserBio, fetchRecommendations } from "../../services/userService";

const RecommendationsPage = () => {
    const [error, setError] = useState("");
    const [users, setUsers] = useState([]);

    const { token, user } = useAuth();

    const findRecommendations = async () => {
        try {
            const ids = await fetchRecommendations();
            console.log(ids);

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
            console.error("Fetching recommendations failed: ", error);
            setError("Failed to fetch recommendations");
        }
    }

    return (
        <>
            <Header></Header>
            {users.length > 0 ? (
                users.map((user) => (
                    <div key={user.id}>
                        <h2>{user.account.username}</h2>
                        <p>Age: {user.bio.age}</p>
                        <p>Gender: {user.bio.gender}</p>
                        <p>Languages: {user.bio.languages}</p>
                        <p>Interests: {user.bio.interests}</p>
                        <p>County: {user.bio.county}</p>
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