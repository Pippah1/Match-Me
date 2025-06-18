import { useAuth } from "../../contexts/AuthContext";

const HomePage = () => {
    const { token, user, login, logout } = useAuth();

    return (
        <>
            <h1>Hello</h1>
            <button onClick={logout}>logout</button>
        </>
    )
}

export default HomePage;