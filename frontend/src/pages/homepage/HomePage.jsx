import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import { fetchUserBio } from "../../services/userService";
import Header from "../../components/Header";

const HomePage = () => {
    const [bio, setBio] = useState(null);
    const [error, setError] = useState("");

    const { token, user } = useAuth();

    const navigate = useNavigate();

    useEffect(() => {
        const fetchBio = async () => {
            try {
                const bioData = await fetchUserBio(token);
                if (!bioData) {
                    navigate("/complete-user")
                } else {
                    setBio(bioData);
                }
            } catch (err) {
                console.error("Login error:", err);
                setError(err);
            }
        }

        if (token) {
            fetchBio();
        }

    }, [token, navigate]);

    if (error) return <h1>{error}</h1>;
    if (!user) return<h1>Loading user</h1>;
    if (!bio) return<h1>Loading bio</h1>; //pilt vaja tööle saada

    return (
        <>
            <Header></Header>

            <h1>Hello, {user.username}</h1>
            <h2>{user.userId}</h2>
            <h3>Age: {bio.age}</h3>
            <h3>Gender: {bio.gender}</h3>
            
            {error && <p style={{ color: "red" }}>{error}</p>}
        </>
    )
}

export default HomePage;