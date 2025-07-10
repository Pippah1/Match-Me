import { useAuth } from "../../contexts/AuthContext";
import { useState } from "react";
import Header from "../../components/header/Header";

const HomePage = () => {
    const [error, setError] = useState("");

    const { user } = useAuth();

    if (error) return <h1>{error}</h1>;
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