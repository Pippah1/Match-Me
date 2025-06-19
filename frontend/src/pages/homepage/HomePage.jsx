import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import { fetchUserBio } from "../../services/userService";

const HomePage = () => {
    const [bio, setBio] = useState(null);

    const { token, user, logout } = useAuth();

    const navigate = useNavigate();

    useEffect(() => {
        const fetchBio = async () => {
            try {
                const bioData = await fetchUserBio(token);
                if (!bioData) {
                    navigate("/complete-bio")
                } else {
                    setBio(bioData);
                }
            } catch (err) {
                console.error("Login error:", err);
                throw err;
            }
        }

        if (token) {
            fetchBio();
        }

    }, [token, navigate]);

    if (!user || !bio) return (<h1>Loading...</h1>);

    return (
        <>
            <h1>Hello, {user.username}</h1>
            <h2>{user.userId}</h2>
            <h3>Age: {bio.age}</h3>
            <h3>Gender: {bio.gender}</h3>
            <button onClick={logout}>logout</button>
        </>
    )
}

export default HomePage;