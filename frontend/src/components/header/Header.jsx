import './header.css'
import { useState } from 'react';
import { Link } from "react-router";
import { useAuth } from '../../contexts/AuthContext.jsx';

function Header() {
  const { user, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);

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
            src={user.profilePic}
            alt={`${user.username}'s profile`}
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

            <p>Username: {user?.username}</p>
            
            <p>Age: {user?.bio?.age}</p>
            <p>Gender: {user?.bio?.gender}</p>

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