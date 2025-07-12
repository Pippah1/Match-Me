import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";
import Header from "../../components/header/Header";
import { fetchUserBio } from "../../services/userService";

const HomePage = () => {
    const [error, setError] = useState("");
    const [bio, setBio] = useState("");

    const { user } = useAuth();

    useEffect(() => {
        const findBio = async () => {
            try {
                const response = await fetchUserBio();
                setBio(response);
            } catch (error) {
                console.error("Fetching bio failed: ", error);
                setError("Failed to fetch bio, complete account on /complete-user");
            }
        }

        findBio();
    }, [])

    if (!user) return<h1>Loading user</h1>;
    
    return (
        <>
            <Header></Header>

            <h1>Hello, {user.username}</h1>
            <h2>{user.userId}</h2>
            
            {error && <p style={{ color: "red" }}>{error}</p>}
        </>
    )
}

export default HomePage;