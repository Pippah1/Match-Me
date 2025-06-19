import { useAuth } from "../../contexts/AuthContext";

const HomePage = () => {
    const { user, logout } = useAuth();

    return (
        <>
            <h1>Hello, {user.username}</h1>
            <h2>{user.userId}</h2>
            <button onClick={logout}>logout</button>
        </>
    )
}

export default HomePage;