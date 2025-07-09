import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { getConnections } from "../../services/connectionsService";
import { fetchOtherUser, fetchOtherUserBio } from "../../services/userService";


const ConnectionsPage = () => {
    const [error, setError] = useState("");
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const findConnections = async () => {
            try {
                const ids = await getConnections();
                console.log("from where", ids);

                const userPromises = ids.map(async (id) => {
                    const userRes = await fetchOtherUser(id);
                
                    const bioRes = await fetchOtherUserBio(id);
                
                    return {
                        id: id,
                        account: userRes,
                        bio: bioRes
                    }               
                });

                const usersData = await Promise.all(userPromises);

                console.log("Fetched users data:", usersData);
                setUsers(usersData);
            } catch (error) {
                console.error("Fetching connections failed: ", error);
                setError("Failed to fetch connections");
            }
        }

        findConnections();
    }, [])

    return (
        <div>
            <Header></Header>
            {users.length > 0 ? (
                users.map((user) => (

                <div key={user.id}>
                    <div>
                        <h2>{user.account.username}</h2>
                        <p>Age: {user.bio.age}</p>
                        <p>Gender: {user.bio.gender}</p>
                        <p>Languages: {user.bio.languages.join(", ")}</p>
                        <p>Interests: {user.bio.interests.join(", ")}</p>
                        <p>County: {user.bio.county}</p>
                    </div>

                    <button>Chat</button>
                    <button>Disconnect</button>
                </div>
                    
                ))
            ) : (
                <p>No connections yet.</p>
            )}
        </div>
    );
}

export default ConnectionsPage;