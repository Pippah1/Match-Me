import { useState } from "react";
import Header from "../../components/Header";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import { fetchRecommendations } from "../../services/userService";

const RecommendationsPage = () => {
    const [error, setError] = useState("");
    const [users, setUsers] = useState([]);

    const { token, user } = useAuth();

    const findRecommendations = async () => {
        try {
            const response = await fetchRecommendations();
            console.log(response);

            setUsers(response);
        } catch (error) {
            console.error("Creating bio failed: ", error);
            setError("Failed to create profile");
        }
    }

    return (
        <>
            <Header></Header>
            {users && (
                users.map((user) => {
                    <h2>{user}</h2>
                })
            )}
            <button onClick={findRecommendations}>Find recommendations</button>
        </>
    )
}

export default RecommendationsPage;