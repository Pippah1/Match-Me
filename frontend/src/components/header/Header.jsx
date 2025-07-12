import './header.css'
import { useState, useEffect} from 'react';
import { Link } from "react-router";
import { useAuth } from '../../contexts/AuthContext.jsx';
import { fetchUserBio, fetchUserProfile } from '../../services/userService.js';
import { interests as interestsOptions} from "../../variables/interests";
import { languages as languagesOptions} from "../../variables/languages";
import { county as countyOptions} from "../../variables/county";
import Select from "react-select";
import api from '../../services/api.js';

function Header() {
  const { user, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [bio, setBio] = useState("");
  const [profile, setProfile] = useState("");
  const [error, setError] = useState("");

  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [languages, setLanguages] = useState([]);
  const [interests, setInterests] = useState([]);
  const [county, setCounty] = useState("");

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

    if (Object.keys(data).length === 0) {
      setError("Please fill out at least one field.");
      return;
    }

    try {
      await api.patch('/bio', data);
      setShowEditModal(false);
      setError("");
      const updatedBio = await fetchUserBio();
      setBio(updatedBio.bio);
    } catch (error) {
      console.error("Updating bio failed: ", error);
      setError("Failed to update profile");
    }
  };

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

  useEffect(() => {
    if (showEditModal && bio) {
      setGender(bio.gender?.toLowerCase() || "");
      setAge(bio.age?.toString() || "");
      setLanguages(
        Array.isArray(bio.languages)
          ? bio.languages.map(lang => ({ value: lang.toLowerCase(), label: lang.toLowerCase() }))
          : []
      );
      setInterests(
        Array.isArray(bio.interests)
          ? bio.interests.map(int => ({ value: int.toLowerCase(), label: int.toLowerCase() }))
          : []
      );
      setCounty(bio.county?.toLowerCase() || "");
    }
  }, [showEditModal, bio]);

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
            <p>Email: {user?.email}</p>
            <img
              src={user?.profilePic || "/default-profile-pic.png"}
              alt={`${user?.username || "User"}'s profile`}
              style={{ width: 60, height: 60, borderRadius: "50%" }}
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
              
            <button onClick={() => {setShowEditModal(true); setShowProfileModal(false);}}>
              Edit Bio
            </button>
          
            <button onClick={handleCloseModal}>Close</button>
          </div>

          
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h1>Edit bio</h1>

            <form onSubmit={handleSubmitBio}>
              <fieldset>
                <legend>Select gender</legend>

                <input
                    type="radio"
                    id="male"
                    name="gender"
                    value="male"
                    checked={gender === "male"}
                    onChange={(e) => setGender(e.target.value)}
                />
                <label htmlFor="male">Male</label>

                <input
                    type="radio"
                    id="female"
                    name="gender"
                    value="female"
                    checked={gender === "female"}
                    onChange={(e) => setGender(e.target.value)}
                />
                <label htmlFor="female">Female</label>
              </fieldset>

              <label htmlFor="age">age</label><br />
              <input type="number" id="age" value={age} onChange={e => {setAge(e.target.value)}} min={0} max={150}/> <br />

              <label htmlFor="languages">Select languages</label><br />
              <Select
                id="languages"
                options={languagesOptions}
                isMulti
                value={languages}
                onChange={(selected) => setLanguages(selected)}
              />

              <label htmlFor="interests">Interests</label><br />
              <Select
                id="interests"
                options={interestsOptions}
                isMulti
                value={interests}
                onChange={(selected) => setInterests(selected)}
              />

              <label htmlFor="county">County</label><br />
              <select
                id="county"
                value={county}
                onChange={(e) => setCounty(e.target.value)}
              >
                
              {countyOptions.map((countyOption, index) => (
                <option key={index} value={countyOption}>
                  {countyOption}
                </option>
              ))}
              </select> <br />

              <button type="submit">Update</button>
            </form>

            <button type="button" onClick={() => setShowEditModal(false)}>Cancel</button>
            {error && <p style={{ color: "red" }}>{error}</p>}
          </div>

        </div>
      )}
    </>
  );
}
export default Header;