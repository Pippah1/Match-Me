import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import { fetchUserBio, fetchUsers } from "../../services/userService";
import { sendRequest } from "../../services/connectionsService";

const HomePage = () => {
    const [bio, setBio] = useState(null);

    const [users, setUsers] = useState([]);

    const { token, user, logout } = useAuth();

    const navigate = useNavigate();

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const users = await fetchUsers();

                setUsers(users);
            } catch (error) {
                
            }
        }

        loadUsers();
    }, [])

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

    const sendConnectionRequest = async () => {
        sendRequest(user.userId, midagi, token);
    }

    if (!user || !bio) return (<h1>Loading...</h1>);

    return (
        <>
            <h1>Hello, {user.username}</h1>
            <h2>{user.userId}</h2>
            <h3>Age: {bio.age}</h3>
            <h3>Gender: {bio.gender}</h3>
            <button onClick={logout}>logout</button>

            <div>
                <ul>
                    {users.map((user) => (
                        <li key={user.userId}>
                            {user.username}
                            <button onClick={sendConnectionRequest()}>
                                Add as friend
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    )
}

export default HomePage;