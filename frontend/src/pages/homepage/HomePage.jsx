import { useAuth } from "../../contexts/AuthContext";
import { useState } from "react";
import Header from "../../components/Header";

const HomePage = () => {
    const [error, setError] = useState("");

    const { token, user, userBio } = useAuth();

    if (error) return <h1>{error}</h1>;
    if (!user) return<h1>Loading user</h1>;
    if (!userBio) return<h1>Loading bio</h1>; //pilt vaja tööle saada

    return (
        <>
            <Header></Header>

            <h1>Hello, {user.username}</h1>
            <h2>{user.userId}</h2>
            <h3>Age: {userBio.age}</h3>
            <h3>Gender: {userBio.gender}</h3>
            
            {error && <p style={{ color: "red" }}>{error}</p>}
        </>
    )
}

export default HomePage;