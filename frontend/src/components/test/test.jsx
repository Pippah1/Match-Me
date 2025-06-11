import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const Hello = () => {
    const { currentUser, login, logout, isAuthenticated, loading } = useContext(AuthContext);

    if (loading) return <p>Loading...</p>;

    return (
        <div>
            {isAuthenticated() ? (
                <>
                <h2>Logged in</h2>
                </>
            ) : (
                <>
                    <h2>Not Logged in</h2>
                </>
            )}
        </div>
    );
};

export default Hello;