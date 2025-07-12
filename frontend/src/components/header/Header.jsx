import './header.css'
import { useState, useEffect} from 'react';
import { Link } from "react-router";
import { useAuth } from '../../contexts/AuthContext.jsx';
import { fetchUserBio, fetchUserProfile } from '../../services/userService.js';

function Header() {
  const { user, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [bio, setBio] = useState("");
  const [profile, setProfile] = useState("");

  useEffect(() => {
    const findBioAndProfile = async () => {
      try {
        const findBio = await fetchUserBio();
        const findProfile = await fetchUserProfile();
        setBio(findBio.bio);
        setProfile(findProfile);
      } catch (error) {
        console.error("Fetching bio failed: ", error);
      }
    }

    findBioAndProfile();
  }, [])



  const handleProfileClick = () => {
    setShowProfileModal(true);
  };

  const handleCloseModal = () => {
    setShowProfileModal(false);
  };

  return (
    <>
      <header className="header">
        <h2>Match-me</h2>
        <nav>
          <Link to="/">Main page</Link>
          <Link to="/recommendations">Recommendations</Link>
          <Link to="/connections">Connections</Link>
          {user?.username === "admin" && (
            <Link to="/create-bots">Create Bots</Link>
          )}
        </nav>

        <div className="nav-links">
          <img
            src={user?.profilePic || "http://localhost:8081/uploads/standard.png"}
            alt={`${user?.username || "default"}'s profile`}
            onClick={handleProfileClick}
            style={{ width: 40, height: 40, borderRadius: "50%", cursor: "pointer" }}
            title="View Profile"
          />
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      {showProfileModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Profile Info</h3>
            
            <p>Username: {user?.username || "N/A"}</p>
            <img
              src={user?.profilePic || "/default-profile-pic.png"}
              alt={`${user?.username || "User"}'s profile`}
              style={{ width: 60, height: 60, borderRadius: "50%", cursor: "pointer" }}
            />
      
            <p>Age: {bio?.age ?? "N/A"}</p>
            <p>Gender: {bio?.gender || "N/A"}</p>
            
            <p>
              Languages: {Array.isArray(bio?.languages) && bio.languages.length > 0
                ? bio.languages.join(", ").toLowerCase()
                : "N/A"}
            </p>
              
            <p>
              Interests: {Array.isArray(bio?.interests) && bio.interests.length > 0
                ? bio.interests.join(", ").toLowerCase()
                : "N/A"}
            </p>
              
            <p>
              County: {bio?.county
                ? bio.county.charAt(0).toUpperCase() + bio.county.slice(1).toLowerCase()
                : "N/A"}
            </p>
              
            <p>About me: {profile?.aboutMe || "N/A"}</p>
              
            <button onClick={() => {
              // implement edit functionality or navigate to profile edit page
              console.log("Edit profile clicked");
            }}>
              Edit Profile
            </button>
          
            <button onClick={handleCloseModal}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
export default Header;