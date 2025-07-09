import { useState } from "react";
import Header from "../../components/Header";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import { fetchOtherUser, fetchRecommendations } from "../../services/userService";

const RecommendationsPage = () => {
    const [error, setError] = useState("");
    const [users, setUsers] = useState([]);

    const { token, user } = useAuth();

    const findRecommendations = async () => {
        try {
            const ids = await fetchRecommendations();
            console.log(ids);

            const userPromises = ids.map(id => fetchOtherUser(id));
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
            {users && users.map((user) => (
                <div key={user.id}>
                    <h2>{user.username}</h2>
                </div>
            ))}
            <button onClick={findRecommendations}>Find recommendations</button>
        </>
    )
}

export default RecommendationsPage;