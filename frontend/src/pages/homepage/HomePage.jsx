import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";
import Header from "../../components/header/Header";
import { fetchUserBio } from "../../services/userService";

const HomePage = () => {
    const [error, setError] = useState("");
    const [bio, setBio] = useState("");
    const [loading, setLoading] = useState(true);

    const { user } = useAuth();

    useEffect(() => {
        const findBio = async () => {
            try {
                setLoading(true);
                const response = await fetchUserBio();
                setBio(response);
            } catch (error) {
                console.error("Fetching bio failed: ", error);
                setError("Failed to fetch bio, complete account on /complete-user");
            } finally {
                setLoading(false);
            }
        }

        if (user) {
            findBio();
        }
    }, [user])

    if (!user) {
        return (
            <div className="app-container">
                <div className="loading">
                    <div className="spinner"></div>
                    Loading user...
                </div>
            </div>
        );
    }
    
    return (
        <div className="app-container">
            <Header />

            <main className="main-content">
                <div className="page-container">
                    <div className="card">
                        <div className="card-header">
                            <h1 className="card-title">Welcome back, {user.username}! 🎉</h1>
                        </div>
                        
                        <div className="card-body">
                            {loading ? (
                                <div className="loading">
                                    <div className="spinner"></div>
                                    Loading your profile...
                                </div>
                            ) : (
                                <>
                                    {error ? (
                                        <div className="error-message">
                                            <strong>Profile Incomplete:</strong> {error}
                                        </div>
                                    ) : (
                                        <div className="success-message">
                                            <strong>Profile Complete!</strong> Your account is set up and ready to go.
                                        </div>
                                    )}

                                    <div className="grid grid-2 mt-4">
                                        <div className="card">
                                            <h3 className="text-yellow">Quick Stats</h3>
                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-between">
                                                    <span className="text-gray">User ID:</span>
                                                    <span>{user.userId}</span>
                                                </div>
                                                <div className="flex flex-between">
                                                    <span className="text-gray">Status:</span>
                                                    <span className={error ? "text-red" : "text-yellow"}>
                                                        {error ? "Incomplete" : "Active"}
                                                    </span>
                                                </div>
                                                <div className="flex flex-between">
                                                    <span className="text-gray">Profile:</span>
                                                    <span className="text-yellow">
                                                        {bio?.age ? `${bio.age} years old` : "Not set"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="card">
                                            <h3 className="text-yellow">Quick Actions</h3>
                                            <div className="flex flex-col gap-3">
                                                <a href="/recommendations" className="text-center">
                                                    <button style={{ width: '100%' }}>
                                                        🔍 Discover People
                                                    </button>
                                                </a>
                                                <a href="/connections" className="text-center">
                                                    <button className="secondary" style={{ width: '100%' }}>
                                                        💬 View Connections
                                                    </button>
                                                </a>
                                                <a href="/complete-user" className="text-center">
                                                    <button className="ghost" style={{ width: '100%' }}>
                                                        ⚙️ Update Profile
                                                    </button>
                                                </a>
                                            </div>
                                        </div>
                                    </div>

                                    {bio && (
                                        <div className="card mt-4">
                                            <h3 className="text-yellow">Your Profile Summary</h3>
                                            <div className="grid grid-3">
                                                {bio.gender && (
                                                    <div className="text-center">
                                                        <div className="text-gray mb-1">Gender</div>
                                                        <div className="text-yellow font-weight-600">
                                                            {bio.gender.charAt(0).toUpperCase() + bio.gender.slice(1).toLowerCase()}
                                                        </div>
                                                    </div>
                                                )}
                                                {bio.county && (
                                                    <div className="text-center">
                                                        <div className="text-gray mb-1">Location</div>
                                                        <div className="text-yellow font-weight-600">
                                                            {bio.county.charAt(0).toUpperCase() + bio.county.slice(1).toLowerCase()}
                                                        </div>
                                                    </div>
                                                )}
                                                {bio.languages && bio.languages.length > 0 && (
                                                    <div className="text-center">
                                                        <div className="text-gray mb-1">Languages</div>
                                                        <div className="text-yellow font-weight-600">
                                                            {bio.languages.length} language{bio.languages.length > 1 ? 's' : ''}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default HomePage;