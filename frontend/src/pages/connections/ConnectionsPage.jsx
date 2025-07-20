import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/header/Header";
import { disconnectConnection, getConnections, getRequests, getSentRequests, requestCancel, respondToRequest } from "../../services/connectionsService";
import { fetchOtherUser, fetchOtherUserBio, fetchOtherUserProfile } from "../../services/userService";
import { useUnreadMessages, useUserStatus } from '../../hooks/useUserStatus';
import OnlineStatusIndicator from '../../components/OnlineStatusIndicator/OnlineStatusIndicator';

const ConnectionsPage = () => {
    const navigate = useNavigate();
    const [connectionsError, setConnectionsError] = useState("");
    const [requestsError, setRequestsError] = useState("");
    const [sentRequestsError, setSentRequestsError] = useState("");
    const { markMessagesAsRead } = useUnreadMessages();
    const [users, setUsers] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [sentUsers, setSentUsers] = useState([]);
    const [infoMessages, setInfoMessages] = useState({});
    const [loading, setLoading] = useState({ connections: true, requests: true, sent: true });
    const [activeTab, setActiveTab] = useState("connections");

    const fetchUsersWithBios = async (ids) => {
        if (!ids || ids.length === 0) return [];
        const userPromises = ids.map(async (id) => {
            try {
                const userRes = await fetchOtherUser(id);
                const bioRes = await fetchOtherUserBio(id);
                const profileRes = await fetchOtherUserProfile(id);
                return { id, account: userRes, bio: bioRes.bio, profile: profileRes };
            } catch (error) {
                console.error(`Failed to fetch user ${id}:`, error);
                return null;
            }
        });
        const results = await Promise.all(userPromises);
        return results.filter(user => user !== null);
    };

    const disconnect = async(id, username) => {
        try {
            const response = await disconnectConnection(id);
            setInfoMessages(prev => ({
                ...prev,
                [id]: `Disconnected from ${username}`
            }));
            
            // Remove user from connections list
            setTimeout(() => {
                setUsers(prev => prev.filter(user => user.id !== id));
                setInfoMessages(prev => {
                    const newMessages = { ...prev };
                    delete newMessages[id];
                    return newMessages;
                });
            }, 2000);
            
        } catch (error) {
            console.error("Failed to disconnect: ", error);
            setInfoMessages(prev => ({
                ...prev,
                [id]: "Failed to disconnect. Please try again."
            }));
        }
    }

    const connectionResponse = async (requesterId, accept, username) => {
        try {
            const response = await respondToRequest(requesterId, accept);
            const message = accept 
                ? `✅ Connected with ${username}!` 
                : `❌ Request from ${username} declined`;
            
            setInfoMessages(prev => ({
                ...prev,
                [requesterId]: message
            }));
            
            // Remove from pending and optionally add to connections
            setTimeout(() => {
                setPendingUsers(prev => prev.filter(user => user.id !== requesterId));
                if (accept) {
                    // Refresh connections to include new connection
                    findConnections();
                }
                setInfoMessages(prev => {
                    const newMessages = { ...prev };
                    delete newMessages[requesterId];
                    return newMessages;
                });
            }, 2000);
            
        } catch (error) {
            console.error("Failed to respond to request: ", error);
            setInfoMessages(prev => ({
                ...prev,
                [requesterId]: "Failed to respond to request. Please try again."
            }));
        }
    }

    const cancelRequest = async (receiverId, username) => {
        try {
            const response = await requestCancel(receiverId);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: `Request to ${username} cancelled`
            }));
            
            // Remove from sent requests
            setTimeout(() => {
                setSentUsers(prev => prev.filter(user => user.id !== receiverId));
                setInfoMessages(prev => {
                    const newMessages = { ...prev };
                    delete newMessages[receiverId];
                    return newMessages;
                });
            }, 2000);
            
        } catch (error) {
            console.error("Failed to cancel request: ", error);
            setInfoMessages(prev => ({
                ...prev,
                [receiverId]: "Failed to cancel request. Please try again."
            }));
        }
    }

    const UserCard = ({ user, actions, infoMessage, type }) => {
        const { isOnline } = useUserStatus(user.account.id);
        
        return (
            <div className="card fade-in" style={{ overflow: 'hidden' }}>
                <div style={{ 
                    background: `linear-gradient(135deg, var(--secondary-black), var(--tertiary-black))`,
                    padding: '1.5rem',
                    textAlign: 'center',
                    borderBottom: '1px solid var(--tertiary-black)'
                }}>
                    <div className="avatar avatar-lg" style={{ margin: '0 auto 1rem', position: 'relative' }}>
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
                        <OnlineStatusIndicator isOnline={isOnline} size="large" />
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem', color: 'var(--primary-yellow)' }}>
                        {user.account.username}
                    </h3>
                    <p className="text-gray" style={{ margin: 0 }}>
                        {user.bio?.age ? `${user.bio.age} years old` : "Age not specified"}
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
                        <div>
                            <div className="info-label" style={{ marginBottom: '0.5rem' }}>Languages:</div>
                            <div className="tags-container">
                                {user.bio.languages.slice(0, 3).map((language, index) => (
                                    <span key={index} className="tag">
                                        {language.charAt(0).toUpperCase() + language.slice(1).toLowerCase()}
                                    </span>
                                ))}
                                {user.bio.languages.length > 3 && (
                                    <span className="tag">+{user.bio.languages.length - 3} more</span>
                                )}
                            </div>
                        </div>
                    )}

                    {user.bio?.interests && user.bio.interests.length > 0 && (
                        <div>
                            <div className="info-label" style={{ marginBottom: '0.5rem' }}>Interests:</div>
                            <div className="tags-container">
                                {user.bio.interests.slice(0, 3).map((interest, index) => (
                                    <span key={index} className="tag">
                                        {interest.charAt(0).toUpperCase() + interest.slice(1).toLowerCase()}
                                    </span>
                                ))}
                                {user.bio.interests.length > 3 && (
                                    <span className="tag">+{user.bio.interests.length - 3} more</span>
                                )}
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
                            <p style={{ margin: 0, lineHeight: '1.5', fontSize: '0.9rem' }}>
                                "{user.profile.aboutMe.length > 100 
                                    ? user.profile.aboutMe.substring(0, 100) + '...' 
                                    : user.profile.aboutMe}"
                            </p>
                        </div>
                    )}
                </div>

                {infoMessage && (
                    <div className={`mt-3 ${infoMessage.includes('✅') || infoMessage.includes('Connected') || infoMessage.includes('cancelled') || infoMessage.includes('Disconnected') ? 'success-message' : 'error-message'}`}>
                        {infoMessage}
                    </div>
                )}

                <div className="mt-4" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {actions}
                </div>
            </div>
        </div>
        );
    };

    const findConnections = async () => {
        try {
            setLoading(prev => ({ ...prev, connections: true }));
            const ids = await getConnections();
            const usersData = await fetchUsersWithBios(ids);
            setUsers(usersData);
            setConnectionsError("");
        } catch (error) {
            console.error("Fetching connections failed: ", error);
            setConnectionsError("Failed to fetch connections");
        } finally {
            setLoading(prev => ({ ...prev, connections: false }));
        }
    };

    const findRequests = async () => {
        try {
            setLoading(prev => ({ ...prev, requests: true }));
            const ids = await getRequests();
            const usersData = await fetchUsersWithBios(ids);
            setPendingUsers(usersData);
            setRequestsError("");
        } catch (error) {
            console.error("Fetching requests failed: ", error);
            setRequestsError("Failed to fetch requests");
        } finally {
            setLoading(prev => ({ ...prev, requests: false }));
        }
    };

    const findSentRequests = async () => {
        try {
            setLoading(prev => ({ ...prev, sent: true }));
            const ids = await getSentRequests();
            const usersData = await fetchUsersWithBios(ids);
            setSentUsers(usersData);
            setSentRequestsError("");
        } catch (error) {
            console.error("Fetching sent requests failed: ", error);
            setSentRequestsError("Failed to fetch sent requests");
        } finally {
            setLoading(prev => ({ ...prev, sent: false }));
        }
    };

    useEffect(() => {
        findConnections();
        findRequests();
        findSentRequests();
    }, []);

    const tabs = [
        { id: "connections", label: "Connections", count: users.length, icon: "💛" },
        { id: "requests", label: "Requests", count: pendingUsers.length, icon: "📩" },
        { id: "sent", label: "Sent", count: sentUsers.length, icon: "📤" }
    ];

    return (
        <div className="app-container">
            <Header />
            
            <main className="main-content">
                <div className="page-container">
                    <div className="card-header">
                        <h1 className="card-title">Your Connections 💬</h1>
                        <p className="text-gray">Manage your connections and requests</p>
                    </div>

                    {/* Tab Navigation */}
                    <div style={{ 
                        display: 'flex', 
                        gap: '1rem', 
                        marginBottom: '2rem',
                        borderBottom: '1px solid var(--tertiary-black)',
                        paddingBottom: '1rem'
                    }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`${activeTab === tab.id ? '' : 'ghost'}`}
                                style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.5rem',
                                    position: 'relative'
                                }}
                            >
                                {tab.icon} {tab.label}
                                {tab.count > 0 && (
                                    <span style={{
                                        background: 'var(--primary-yellow)',
                                        color: 'var(--text-dark)',
                                        borderRadius: '10px',
                                        padding: '2px 6px',
                                        fontSize: '0.75rem',
                                        fontWeight: '600',
                                        minWidth: '18px',
                                        textAlign: 'center'
                                    }}>
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Connections Tab */}
                    {activeTab === "connections" && (
                        <section className="fade-in">
                            {connectionsError && (
                                <div className="error-message mb-4">{connectionsError}</div>
                            )}
                            
                            {loading.connections ? (
                                <div className="loading">
                                    <div className="spinner"></div>
                                    Loading your connections...
                                </div>
                            ) : users.length > 0 ? (
                                <div className="grid grid-2">
                                    {users.map((user) => (
                                        <UserCard
                                            key={user.id}
                                            user={user}
                                            type="connection"
                                            actions={
                                                <>
                                                    <button 
                                                        className="btn-icon flex-1"
                                                        onClick={() => {
                                                            markMessagesAsRead(user.id);
                                                            navigate(`/chat/${user.id}`);
                                                        }}
                                                        disabled={infoMessages[user.id]}
                                                    >
                                                        💬 Chat
                                                    </button>
                                                    <button 
                                                        className="ghost btn-icon"
                                                        onClick={() => disconnect(user.id, user.account.username)}
                                                        disabled={infoMessages[user.id]}
                                                    >
                                                        🔗 Disconnect
                                                    </button>
                                                </>
                                            }
                                            infoMessage={infoMessages[user.id]}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center" style={{ 
                                    padding: '4rem 2rem',
                                    background: 'var(--secondary-black)',
                                    borderRadius: 'var(--border-radius-large)',
                                    border: '2px dashed var(--tertiary-black)'
                                }}>
                                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💛</div>
                                    <h3 className="text-yellow mb-3">No Connections Yet</h3>
                                    <p className="text-gray mb-4">
                                        Start connecting with people to see them here!
                                    </p>
                                    <a href="/recommendations">
                                        <button className="btn-icon">
                                            🔍 Discover People
                                        </button>
                                    </a>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Pending Requests Tab */}
                    {activeTab === "requests" && (
                        <section className="fade-in">
                            {requestsError && (
                                <div className="error-message mb-4">{requestsError}</div>
                            )}
                            
                            {loading.requests ? (
                                <div className="loading">
                                    <div className="spinner"></div>
                                    Loading pending requests...
                                </div>
                            ) : pendingUsers.length > 0 ? (
                                <div className="grid grid-2">
                                    {pendingUsers.map((user) => (
                                        <UserCard
                                            key={user.id}
                                            user={user}
                                            type="request"
                                            actions={
                                                <>
                                                    <button 
                                                        className="btn-icon flex-1"
                                                        onClick={() => connectionResponse(user.id, true, user.account.username)}
                                                        disabled={infoMessages[user.id]}
                                                    >
                                                        ✅ Accept
                                                    </button>
                                                    <button 
                                                        className="ghost btn-icon flex-1"
                                                        onClick={() => connectionResponse(user.id, false, user.account.username)}
                                                        disabled={infoMessages[user.id]}
                                                    >
                                                        ❌ Decline
                                                    </button>
                                                </>
                                            }
                                            infoMessage={infoMessages[user.id]}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center" style={{ 
                                    padding: '4rem 2rem',
                                    background: 'var(--secondary-black)',
                                    borderRadius: 'var(--border-radius-large)',
                                    border: '2px dashed var(--tertiary-black)'
                                }}>
                                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📩</div>
                                    <h3 className="text-yellow mb-3">No Pending Requests</h3>
                                    <p className="text-gray">
                                        You'll see connection requests from other users here.
                                    </p>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Sent Requests Tab */}
                    {activeTab === "sent" && (
                        <section className="fade-in">
                            {sentRequestsError && (
                                <div className="error-message mb-4">{sentRequestsError}</div>
                            )}
                            
                            {loading.sent ? (
                                <div className="loading">
                                    <div className="spinner"></div>
                                    Loading sent requests...
                                </div>
                            ) : sentUsers.length > 0 ? (
                                <div className="grid grid-2">
                                    {sentUsers.map((user) => (
                                        <UserCard
                                            key={user.id}
                                            user={user}
                                            type="sent"
                                            actions={
                                                <button 
                                                    className="ghost btn-icon w-full"
                                                    onClick={() => cancelRequest(user.id, user.account.username)}
                                                    disabled={infoMessages[user.id]}
                                                >
                                                    ✕ Cancel Request
                                                </button>
                                            }
                                            infoMessage={infoMessages[user.id]}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center" style={{ 
                                    padding: '4rem 2rem',
                                    background: 'var(--secondary-black)',
                                    borderRadius: 'var(--border-radius-large)',
                                    border: '2px dashed var(--tertiary-black)'
                                }}>
                                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📤</div>
                                    <h3 className="text-yellow mb-3">No Sent Requests</h3>
                                    <p className="text-gray mb-4">
                                        Requests you send to others will appear here.
                                    </p>
                                    <a href="/recommendations">
                                        <button className="btn-icon">
                                            🎯 Find People to Connect
                                        </button>
                                    </a>
                                </div>
                            )}
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}

export default ConnectionsPage;