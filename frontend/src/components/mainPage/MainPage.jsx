import Header from "../header/Header";
import { useEffect, useState, useCallback } from "react";
import useAuthCheck from '../auth/AuthChecker';
import { useNavigate } from "react-router";
import { 
    fetchProfiles, 
    fetchUser, 
    fetchUserProfile, 
    fetchUserBio, 
    fetchRecommendations,
    fetchConnections,
    createConnection
} from '../service/profileService';
import SwipeCard from './SwipeCard';
import '../../styles/MainPage.css';

const MainPage = () => {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);
    const [profiles, setProfiles] = useState([]);
    const [current, setCurrent] = useState(0);
    const [noMoreProfiles, setNoMoreProfiles] = useState(false);
    const [matches, setMatches] = useState([]);    const [modalInfo, setModalInfo] = useState(null);
    const [loadingConnections, setLoadingConnections] = useState(false);

    const navigate = useNavigate();

    useAuthCheck({ setUser, setIsLoggedIn, setLoading });
    
    const fetchProfileData = useCallback(() => {
        // First, fetch recommendations for IDs
        fetchRecommendations()
            .then(recommendationData => {
                if (recommendationData && recommendationData.length > 0) {
                    // Get the IDs from the recommendations
                    const userIds = recommendationData.map(rec => rec.id);
                    
                    // Fetch full details for each recommended user
                    const userPromises = userIds.map(id => {
                        return Promise.all([
                            fetchUser(id),
                            fetchUserProfile(id),
                            fetchUserBio(id)
                        ]).then(([userData, profileData, bioData]) => {
                            return {
                                id: userData.id,
                                username: userData.username,
                                profileImage: userData.profileImage,
                                bio: profileData.bio,
                                pictures: profileData.pictures,
                                age: bioData.age,
                                location: bioData.location,
                                interests: bioData.interests
                            };
                        });
                    });
                    
                    // Wait for all users to be fetched
                    return Promise.all(userPromises);
                } else {
                    return [];
                }
            })
            .then(completeProfiles => {
                if (completeProfiles.length > 0) {
                    setProfiles(completeProfiles);
                    setNoMoreProfiles(false);
                } else {
                    // Fallback to legacy endpoint if needed
                    return fetchProfiles();
                }
            })
            .then(data => {
                if (data && data.length > 0) {
                    setProfiles(data);
                    setNoMoreProfiles(false);
                } else {
                    setNoMoreProfiles(true);
                }
            })
            .catch(error => {
                console.error("Error fetching profiles:", error);
            });
    }, []);    useEffect(() => {
        fetchProfileData();
        
        // Load matches from the connections API
        if (isLoggedIn) {
            setLoadingConnections(true);
            
            fetchConnections()
                .then(connections => {
                    if (connections && connections.length > 0) {
                        // Extract just the IDs
                        const connectionIds = connections.map(conn => conn.id);
                        setMatches(connectionIds);
                        
                        // Save to localStorage as backup
                        localStorage.setItem('matches', JSON.stringify(connectionIds));
                    } else {
                        // Fallback to localStorage if needed
                        const savedMatches = localStorage.getItem('matches');
                        if (savedMatches) {
                            try {
                                const parsedMatches = JSON.parse(savedMatches);
                                setMatches(parsedMatches);
                            } catch (error) {
                                console.error("Error parsing matches from localStorage:", error);
                                setMatches([]);
                            }
                        }
                    }
                })
                .finally(() => {
                    setLoadingConnections(false);
                });
            // Error handling moved to the service
        }
    }, [fetchProfileData, isLoggedIn]);

    useEffect(() => {
        if (!loading && !isLoggedIn) {
            navigate('/login');
        }
    }, [navigate, loading, isLoggedIn]);

    const handleSwipeLeft = () => {
        // Move to next profile
        if (current < profiles.length - 1) {
            setCurrent(current + 1);
        } else {
            setNoMoreProfiles(true);
        }
    };    const handleSwipeRight = () => {
        // Add to matches and move to next profile
        if (profiles[current]) {
            // Prevent duplicate matches
            if (!matches.includes(profiles[current].id)) {
                const newMatches = [...matches, profiles[current].id];
                setMatches(newMatches);
                localStorage.setItem('matches', JSON.stringify(newMatches));
                
                // Make API call to save the match
                createConnection(profiles[current].id)
                    .then(response => {
                        if (response && response.id) {
                            console.log(`Successfully matched with user: ${profiles[current].username} (ID: ${profiles[current].id})`);
                        }
                    })
                    .catch(error => {
                        console.error("Error creating connection:", error);
                        // Keep the match in local state even if the API call fails
                    });
            }
            
            if (current < profiles.length - 1) {
                setCurrent(current + 1);
            } else {
                setNoMoreProfiles(true);
            }
        }
    };

    const showProfileInfo = () => {
        if (profiles[current]) {
            setModalInfo(profiles[current]);
        }
    };

    const closeModal = () => {
        setModalInfo(null);
    };

    const handleRefresh = () => {
        fetchProfileData();
        setCurrent(0);
    };

    const handleChatNavigate = (profileId) => {
        navigate(`/chat?user=${profileId}`);
    };

    if (loading) {
        return <div className="loading-spinner">Loading...</div>;
    }

    return (
        <>
            <Header />
            <div className="main-container">
                <h1 className="main-title">Find Your Match</h1>
                
                {noMoreProfiles ? (
                    <div className="no-profiles">
                        <h3>No more profiles to show right now</h3>
                        <p>Check back later or update your preferences</p>
                        <button className="refresh-button" onClick={handleRefresh}>
                            Refresh
                        </button>
                    </div>
                ) : profiles.length > 0 ? (
                    <div className="swipe-container">
                        <SwipeCard 
                            profile={profiles[current]} 
                            onSwipeLeft={handleSwipeLeft}
                            onSwipeRight={handleSwipeRight}
                            onShowInfo={showProfileInfo}
                        />
                    </div>
                ) : (
                    <div className="loading-profiles">
                        <p>Loading profiles...</p>
                    </div>
                )}                {(matches.length > 0 || loadingConnections) && (
                    <div className="matches-section">
                        <h3>
                            Your Matches {matches.length > 0 ? `(${matches.length})` : ''}
                            {loadingConnections && <span className="loading-indicator">Loading...</span>}
                        </h3>
                        <div className="matches-list">
                            {loadingConnections && matches.length === 0 ? (
                                <div className="loading-matches">
                                    <div className="spinner"></div>
                                    <p>Loading your matches...</p>
                                </div>
                            ) : (
                                matches.map(matchId => {
                                    const matchProfile = profiles.find(p => p.id === matchId);
                                    return matchProfile ? (
                                        <div key={matchId} className="match-item" onClick={() => handleChatNavigate(matchId)}>
                                            <img 
                                                src={matchProfile.pictures && matchProfile.pictures.length > 0 
                                                    ? matchProfile.pictures[0] 
                                                    : 'https://via.placeholder.com/50'} 
                                                alt={matchProfile.username || 'Match'} 
                                            />
                                            <span>{matchProfile.username || 'User'}</span>
                                        </div>
                                    ) : (
                                        <div key={matchId} className="match-item pending">
                                            <img 
                                                src={'https://via.placeholder.com/50'} 
                                                alt={'Loading'} 
                                            />
                                            <span>ID: {matchId}</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>
              {modalInfo && (
                <div className="profile-modal-overlay" onClick={closeModal}>
                    <div className="profile-modal" onClick={e => e.stopPropagation()}>
                        <button className="close-button" onClick={closeModal}>×</button>
                        <h3>{modalInfo.username || 'User'}, {modalInfo.age || '?'}</h3>
                        
                        {modalInfo.location && (
                            <p className="location">
                                <span className="location-icon">📍</span>
                                {modalInfo.location}
                            </p>
                        )}
                        
                        {modalInfo.bio && <p className="bio">{modalInfo.bio}</p>}
                        
                        {modalInfo.interests && modalInfo.interests.length > 0 && (
                            <div className="interests">
                                <h4>Interests</h4>
                                <div className="interest-tags">
                                    {modalInfo.interests.map((interest, i) => (
                                        <span key={i} className="interest-tag">{interest}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        <div className="image-gallery modal-gallery">
                            {modalInfo.pictures && modalInfo.pictures.length > 0 ? (
                                modalInfo.pictures.map((pic, i) => (
                                    <img 
                                        key={i} 
                                        src={pic} 
                                        alt={`${modalInfo.username || 'User'} photo ${i+1}`}
                                        onClick={() => window.open(pic, '_blank')}
                                    />
                                ))
                            ) : (
                                <div className="no-pictures">No pictures available</div>
                            )}
                        </div>
                        
                        <div className="modal-actions">
                            <button 
                                className="reject-button" 
                                onClick={() => { handleSwipeLeft(); closeModal(); }}
                            >
                                Pass
                            </button>
                            <button 
                                className={`accept-button ${matches.includes(modalInfo.id) ? 'already-matched' : ''}`} 
                                onClick={() => { 
                                    if (!matches.includes(modalInfo.id)) {
                                        handleSwipeRight(); 
                                    }
                                    closeModal(); 
                                }}
                                disabled={matches.includes(modalInfo.id)}
                            >
                                {matches.includes(modalInfo.id) ? 'Already Matched' : 'Like'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default MainPage;