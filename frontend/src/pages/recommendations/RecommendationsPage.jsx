import { useState, useEffect } from "react";
import Header from "../../components/header/Header";
import { useAuth } from "../../contexts/AuthContext";
import { fetchOtherUser, fetchOtherUserBio, fetchOtherUserProfile, fetchRecommendations } from "../../services/userService";
import { dismissRecommendation, sendRequest } from "../../services/connectionsService";
import { useUserStatus } from '../../hooks/useUserStatus';
import OnlineStatusIndicator from '../../components/OnlineStatusIndicator/OnlineStatusIndicator';

const RecommendationsPage = () => {
    const [error, setError] = useState("");
    const [infoMessages, setInfoMessages] = useState({});
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [autoLoad, setAutoLoad] = useState(true);

    const findRecommendations = async () => {
        try {
            setLoading(true);
            setError("");
            const ids = await fetchRecommendations();

            if (!ids || ids.length === 0) {
                setError("No more recommendations available. Try updating your preferences or check back later!");
            } else {
                const userPromises = ids.map(async (id) => {
                    const userRes = await fetchOtherUser(id);
                    const bioRes = await fetchOtherUserBio(id);
                    const profileRes = await fetchOtherUserProfile(id);

                    return {
                        id: id,
                        account: userRes,
                        bio: bioRes.bio,
                        profile: profileRes
                    }               
                });

                const usersData = await Promise.all(userPromises);
                setUsers(usersData);
            }
        } catch (error) {
            console.error("Fetching recommendations failed: " + error);
            if (error.response && error.response.data) {
                setError("Failed to fetch recommendations: " + error.response.data + ". Complete your preferences to get better matches!");
            } else {
                setError("Failed to fetch recommendations. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    const connectionRequest = async (receiverId, username) => {
        try {
            const response = await sendRequest(receiverId);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: `Connection request sent to ${username}! 🎉`
            }));
            
            // Remove the user from the list after connecting
            setTimeout(() => {
                setUsers(prev => prev.filter(user => user.id !== receiverId));
                setInfoMessages(prev => {
                    const newMessages = { ...prev };
                    delete newMessages[receiverId];
                    return newMessages;
                });
            }, 2000);
            
        } catch (error) {
            console.error("Sending connection request failed: " + error);
            if (error.response && error.response.data) {
                setInfoMessages(prev => ({
                    ...prev,
                    [receiverId]: "Failed to send request: " + error.response.data
                }));
            } else {
                setInfoMessages(prev => ({
                    ...prev,
                    [receiverId]: "Failed to send connection request. Please try again."
                }));
            }
        }
    }

    const connectionDismissed = async (receiverId, username) => {
        try {
            const response = await dismissRecommendation(receiverId);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: `${username} dismissed. Finding new matches...`
            }));
            
            // Remove the user from the list after dismissing
            setTimeout(() => {
                setUsers(prev => prev.filter(user => user.id !== receiverId));
                setInfoMessages(prev => {
                    const newMessages = { ...prev };
                    delete newMessages[receiverId];
                    return newMessages;
                });
            }, 1500);
            
        } catch (error) {
            console.error("Dismissing recommendation failed: ", error);
            if (error.response && error.response.data) {
                setInfoMessages(prev => ({
                    ...prev,
                    [receiverId]: "Failed to dismiss: " + error.response.data
                }));
            } else {
                setInfoMessages(prev => ({
                    ...prev,
                    [receiverId]: "Failed to dismiss recommendation. Please try again."
                }));
            }
        }
    }

    const getAgeDisplay = (age) => {
        return age ? `${age} years old` : "Age not specified";
    };

    const formatList = (list) => {
        if (!list || list.length === 0) return "Not specified";
        return list.map(item => 
            item.charAt(0).toUpperCase() + item.slice(1).toLowerCase()
        ).join(", ");
    };

    useEffect(() => {
        if (autoLoad) {
            findRecommendations();
            setAutoLoad(false);
        }
    }, [autoLoad]);

    return (
        <div className="app-container">
            <Header />
            
            <main className="main-content">
                <div className="page-container">
                    <div className="card-header">
                        <h1 className="card-title">Discover Amazing People ✨</h1>
                        <button 
                            onClick={findRecommendations}
                            disabled={loading}
                            className="btn-icon"
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                                    Finding Matches...
                                </>
                            ) : (
                                <>
                                    🔄 Refresh Recommendations
                                </>
                            )}
                        </button>
                    </div>

                    {error && (
                        <div className="error-message mb-4">
                            <strong>Oops!</strong> {error}
                            {error.includes("preferences") && (
                                <div style={{ marginTop: '0.5rem' }}>
                                    <a href="/complete-preferences" style={{ color: 'inherit', textDecoration: 'underline' }}>
                                        Complete your preferences here →
                                    </a>
                                </div>
                            )}
                        </div>
                    )}

                    {loading && users.length === 0 ? (
                        <div className="loading">
                            <div className="spinner"></div>
                            Finding your perfect matches...
                        </div>
                    ) : users.length > 0 ? (
                        <div className="grid grid-2" style={{ gap: '2rem' }}>
                            {users.map((user) => (
                                <div key={user.id} className="card fade-in" style={{ overflow: 'hidden' }}>
                                    <div style={{ 
                                        background: `linear-gradient(135deg, var(--secondary-black), var(--tertiary-black))`,
                                        padding: '2rem',
                                        textAlign: 'center',
                                        borderBottom: '1px solid var(--tertiary-black)'
                                    }}>
                                        <div className="avatar avatar-lg" style={{ margin: '0 auto 1rem' }}>
                                            {user.account.profilePic ? (
                                                <img
                                                    src={user.account.profilePic}
                                                    alt={`${user.account.username}'s profile`}
                                                    style={{ 
                                                        width: '100%', 
                                                        height: '100%', 
                                                        objectFit: 'cover',
                                                        borderRadius: '50%'
                                                    }}
                                                />
                                            ) : (
                                                user.account.username?.charAt(0).toUpperCase() || 'U'
                                            )}
                                        </div>
                                        <h2 style={{ margin: '0 0 0.5rem', color: 'var(--primary-yellow)' }}>
                                            {user.account.username}
                                        </h2>
                                        <p className="text-gray" style={{ margin: 0 }}>
                                            {getAgeDisplay(user.bio?.age)}
                                        </p>
                                    </div>

                                    <div style={{ padding: '1.5rem' }}>
                                        <div className="flex flex-col gap-3">
                                            {user.bio?.gender && (
                                                <div className="info-item">
                                                    <span className="info-label">Gender:</span>
                                                    <span className="info-value">
                                                        {user.bio.gender.charAt(0).toUpperCase() + user.bio.gender.slice(1).toLowerCase()}
                                                    </span>
                                                </div>
                                            )}

                                            {user.bio?.county && (
                                                <div className="info-item">
                                                    <span className="info-label">Location:</span>
                                                    <span className="info-value">
                                                        {user.bio.county.charAt(0).toUpperCase() + user.bio.county.slice(1).toLowerCase()}
                                                    </span>
                                                </div>
                                            )}

                                            {user.bio?.languages && user.bio.languages.length > 0 && (
                                                <div style={{ marginBottom: '1rem' }}>
                                                    <div className="info-label" style={{ marginBottom: '0.5rem' }}>Languages:</div>
                                                    <div className="tags-container">
                                                        {user.bio.languages.map((language, index) => (
                                                            <span key={index} className="tag">
                                                                {language.charAt(0).toUpperCase() + language.slice(1).toLowerCase()}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {user.bio?.interests && user.bio.interests.length > 0 && (
                                                <div style={{ marginBottom: '1rem' }}>
                                                    <div className="info-label" style={{ marginBottom: '0.5rem' }}>Interests:</div>
                                                    <div className="tags-container">
                                                        {user.bio.interests.map((interest, index) => (
                                                            <span key={index} className="tag">
                                                                {interest.charAt(0).toUpperCase() + interest.slice(1).toLowerCase()}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {user.profile?.aboutMe && (
                                                <div style={{ 
                                                    background: 'var(--primary-black)', 
                                                    padding: '1rem', 
                                                    borderRadius: 'var(--border-radius)',
                                                    border: '1px solid var(--tertiary-black)'
                                                }}>
                                                    <div className="info-label" style={{ marginBottom: '0.5rem' }}>About:</div>
                                                    <p style={{ margin: 0, lineHeight: '1.5' }}>
                                                        "{user.profile.aboutMe}"
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {infoMessages[user.id] && (
                                            <div className={`mt-3 ${infoMessages[user.id].includes('sent') || infoMessages[user.id].includes('dismissed') ? 'success-message' : 'error-message'}`}>
                                                {infoMessages[user.id]}
                                            </div>
                                        )}

                                        <div className="flex gap-2 mt-4">
                                            <button 
                                                onClick={() => connectionRequest(user.id, user.account.username)}
                                                className="flex-1 btn-icon"
                                                disabled={infoMessages[user.id]}
                                            >
                                                💛 Connect
                                            </button>
                                            <button 
                                                onClick={() => connectionDismissed(user.id, user.account.username)}
                                                className="ghost flex-1 btn-icon"
                                                disabled={infoMessages[user.id]}
                                            >
                                                ✕ Pass
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : !loading && (
                        <div className="text-center" style={{ 
                            padding: '4rem 2rem',
                            background: 'var(--secondary-black)',
                            borderRadius: 'var(--border-radius-large)',
                            border: '2px dashed var(--tertiary-black)'
                        }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
                            <h2 className="text-yellow mb-3">No Recommendations Yet</h2>
                            <p className="text-gray mb-4">
                                We're looking for amazing people who match your preferences!
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button 
                                    onClick={findRecommendations}
                                    className="btn-icon"
                                >
                                    🎯 Find Matches
                                </button>
                                <a href="/complete-preferences">
                                    <button className="secondary btn-icon">
                                        ⚙️ Update Preferences
                                    </button>
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}

export default RecommendationsPage;