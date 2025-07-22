import './header.css'
import { useState, useEffect} from 'react';
import { Link, useLocation } from "react-router-dom";
import { useAuth } from '../../contexts/AuthContext.jsx';
import { fetchUserBio, fetchUserProfile } from '../../services/userService.js';
import { interests as interestsOptions} from "../../variables/interests";
import { languages as languagesOptions} from "../../variables/languages";
import { county as countyOptions} from "../../variables/county";
import { useUnreadMessages } from '../../hooks/useUserStatus.js';
import Select from "react-select";
import api from '../../services/api.js';

function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bio, setBio] = useState("");
  const [profile, setProfile] = useState("");
  const [error, setError] = useState("");
  const { totalUnread } = useUnreadMessages();
  const [loading, setLoading] = useState(false);

  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [languages, setLanguages] = useState([]);
  const [interests, setInterests] = useState([]);
  const [county, setCounty] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const customSelectStyles = {
    control: (provided) => ({
      ...provided,
      backgroundColor: 'var(--primary-black)',
      borderColor: 'var(--tertiary-black)',
      borderWidth: '2px',
      borderRadius: 'var(--border-radius)',
      minHeight: '48px',
      '&:hover': {
        borderColor: 'var(--primary-yellow)',
      }
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: 'var(--secondary-black)',
      border: '1px solid var(--tertiary-black)',
      borderRadius: 'var(--border-radius)',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected 
        ? 'var(--primary-yellow)' 
        : state.isFocused 
        ? 'var(--tertiary-black)' 
        : 'transparent',
      color: state.isSelected ? 'var(--text-dark)' : 'var(--text-light)',
      '&:hover': {
        backgroundColor: 'var(--tertiary-black)',
        color: 'var(--text-light)',
      }
    }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: 'var(--primary-yellow)',
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      color: 'var(--text-dark)',
      fontWeight: '500',
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: 'var(--text-dark)',
      '&:hover': {
        backgroundColor: 'var(--secondary-yellow)',
        color: 'var(--text-dark)',
      }
    }),
    singleValue: (provided) => ({
      ...provided,
      color: 'var(--text-light)',
    }),
    placeholder: (provided) => ({
      ...provided,
      color: 'var(--text-gray)',
    }),
    input: (provided) => ({
      ...provided,
      color: 'var(--text-light)',
    }),
  };

  const isActivePage = (path) => {
    return location.pathname === path;
  };

  const handleSubmitBio = async (e) => {
    e.preventDefault();

    const data = {};

    if (gender) data.gender = gender.toUpperCase();
    if (age) data.age = parseInt(age);
    if (languages && languages.length > 0) {
      data.languages = languages.map(language => language.value.toUpperCase());
    }
    if (interests && interests.length > 0) {
      data.interests = interests.map(interest => interest.value.toUpperCase());
    }
    if (county) data.county = county.toUpperCase();

    if (Object.keys(data).length === 0 && !selectedFile) {
      setError("Please fill out at least one field.");
      return;
    }

    if (selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);

      await api.patch('/profile-picture', formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });


    }

    try {
      await api.patch('/bio', data);
      setShowEditModal(false);
      setError("");
      const updatedBio = await fetchUserBio();
      setBio(updatedBio);

      setGender("");
      setAge("");
      setLanguages([]);
      setInterests([]);
      setCounty("");
    } catch (error) {
      console.error("Error updating bio:", error);
      setError("Failed to update bio. Please try again.");
    }
  };

  const handleCloseModal = () => {
    setShowProfileModal(false);
    setShowEditModal(false);
    setError("");

    setGender("");
    setAge("");
    setLanguages([]);
    setInterests([]);
    setCounty("");
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  useEffect(() => {
    const findBio = async () => {
      try {
        const response = await fetchUserBio();
        setBio(response);
      } catch (error) {
        console.error("Fetching bio failed: ", error);
      }
    };

    const findProfile = async () => {
      try {
        const response = await fetchUserProfile();
        setProfile(response);
      } catch (error) {
        console.error("Fetching profile failed: ", error);
      }
    };

    if (user) {
      findBio();
      findProfile();
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {

      if (file.size > 5 * 1024 * 1024) {
          setError("File size must be less than 5MB.");
          return;
      }

      if (!file.type.startsWith('image/')) {
          setError("Please select an image file.");
          return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  const handleDeletePicture = async () => {
    if (loading) return;
    try {
      setLoading(true);
      await api.delete('/profile-picture');
      setSelectedFile(null);
      
      setError(null);
      alert("Profile picture deleted successfully");
    } catch (error) {
      console.error(error);
      setError("Failed to delete profile picture");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="header">
        <Link to="/" className="logo">
          Kood // Bumble
        </Link>

        <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <Link 
            to="/" 
            className={`nav-link ${isActivePage('/') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </Link>
          <Link 
            to="/recommendations" 
            className={`nav-link ${isActivePage('/recommendations') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Discover
          </Link>
          <Link 
            to="/connections" 
            className={`nav-link ${isActivePage('/connections') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Connections
            {totalUnread > 0 && (
              <span className="notification-badge">{totalUnread}</span>
            )}
          </Link>
        {user?.username === "admin" && (
          <Link 
            to="/create-bots" 
            className={`nav-link ${isActivePage('/create-bots') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Create Bots
          </Link>
        )}

        </nav>

        <div className="header-buttons">
          <div className="profile-section">
            <span className="username">Hello, {user.username}</span>
                        <div 
              className="profile-avatar"
              onClick={() => setShowProfileModal(true)}
              title="View Profile"
            >
              {user.profilePic ? (
                <img
                  src={user.profilePic}
                  alt={`${user.username}'s profile`}
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                    borderRadius: '50%'
                  }}
                />
              ) : (
                user.username?.charAt(0).toUpperCase() || 'U'
              )}
            </div>
          </div>

          <button 
            className="secondary"
            onClick={handleLogout}
          >
            Logout
          </button>

          <button 
            className="mobile-menu-toggle"
            onClick={toggleMobileMenu}
          >
            ☰
          </button>
        </div>
      </header>

      {showProfileModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Profile Information</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="user-info">
                <div className="info-item">
                  <span className="info-label">Username:</span>
                  <span className="info-value">{user.username}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user.email}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Gender:</span>
                  <span className="info-value">
                    {bio?.bio.gender 
                      ? bio.bio.gender.charAt(0).toUpperCase() + bio.bio.gender.slice(1).toLowerCase()
                      : "Not specified"}
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Age:</span>
                  <span className="info-value">{bio?.bio.age || "Not specified"}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">County:</span>
                  <span className="info-value">
                    {bio?.bio.county
                      ? bio.bio.county.charAt(0).toUpperCase() + bio.bio.county.slice(1).toLowerCase()
                      : "Not specified"}
                  </span>
                </div>
                
                {bio?.bio.languages && bio.bio.languages.length > 0 && (
                  <div className="info-item">
                    <span className="info-label">Languages:</span>
                    <div className="tags-container">
                      {bio.bio.languages.map((language, index) => (
                        <span key={index} className="tag">
                          {language.charAt(0).toUpperCase() + language.slice(1).toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {bio?.bio.interests && bio.bio.interests.length > 0 && (
                  <div className="info-item">
                    <span className="info-label">Interests:</span>
                    <div className="tags-container">
                      {bio.bio.interests.map((interest, index) => (
                        <span key={index} className="tag">
                          {interest.charAt(0).toUpperCase() + interest.slice(1).toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="info-item">
                  <span className="info-label">About me:</span>
                  <span className="info-value">{profile?.aboutMe || "No description provided"}</span>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  className="secondary"
                  onClick={() => {setShowEditModal(true); setShowProfileModal(false);}}
                >
                  Edit Profile
                </button>
                <button onClick={handleCloseModal}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Edit Profile</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>

            <div className="modal-body">
              <form onSubmit={handleSubmitBio}>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="gender"
                        value="male"
                        checked={gender === "male"}
                        onChange={(e) => setGender(e.target.value)}
                        style={{ accentColor: 'var(--primary-yellow)' }}
                      />
                      Male
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="gender"
                        value="female"
                        checked={gender === "female"}
                        onChange={(e) => setGender(e.target.value)}
                        style={{ accentColor: 'var(--primary-yellow)' }}
                      />
                      Female
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="age" className="form-label">Age</label>
                  <input 
                    type="number" 
                    id="age" 
                    className="form-input"
                    value={age} 
                    onChange={e => setAge(e.target.value)} 
                    min={18} 
                    max={150}
                    placeholder="Enter your age"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="languages" className="form-label">Languages</label>
                  <Select
                    id="languages"
                    className="form-select"
                    options={languagesOptions}
                    isMulti
                    value={languages}
                    onChange={(selected) => setLanguages(selected)}
                    placeholder="Select languages you speak"
                    styles={customSelectStyles}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="interests" className="form-label">Interests</label>
                  <Select
                    id="interests"
                    className="form-select"
                    options={interestsOptions}
                    isMulti
                    value={interests}
                    onChange={(selected) => setInterests(selected)}
                    placeholder="Select your interests"
                    styles={customSelectStyles}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="county" className="form-label">County</label>
                  <select
                    id="county"
                    className="form-input"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                  >
                    <option value="">Select your county</option>
                    {countyOptions.map((countyOption, index) => (
                      <option key={index} value={countyOption}>
                        {countyOption}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="pictureFile" className="form-label">Change Profile Picture</label>
                          <div style={{ 
                            border: '2px dashed var(--tertiary-black)', 
                            borderRadius: 'var(--border-radius)',
                            padding: '2rem',
                            textAlign: 'center',
                            transition: 'var(--transition)'
                          }}>
                          <input 
                            type="file"
                            id="pictureFile"
                            accept="image/*"
                            onChange={handleFileChange}
                            disabled={loading}
                            style={{ display: 'none' }}
                          />
                          <label 
                            htmlFor="pictureFile" 
                            style={{ 
                                cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'block'
                            }}
                          >
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📷</div>
                        {selectedFile ? (
                          <>
                              <p className="text-yellow" style={{ fontWeight: '600' }}>
                                  {selectedFile.name}
                              </p>
                              <p className="text-gray">Click to change</p>
                          </>
                        ) : (
                          <>
                              <p className="text-light">Click to upload a profile picture</p>
                              <p className="text-gray">Max 5MB, JPG, PNG, GIF</p>
                          </>
                        )}
                    </label>

                    <button 
        type="button"
        onClick={handleDeletePicture}
        disabled={loading}
        style={{
            marginTop: '1rem',
            backgroundColor: 'var(--error-color)',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--border-radius)',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'var(--transition)'
        }}
    >
        Delete Profile Picture
    </button>
                  </div>

                  
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="form-actions">
                  <button type="button" className="ghost" onClick={handleCloseModal}>
                    Cancel
                  </button>
                  <button type="submit">Update Profile</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;
