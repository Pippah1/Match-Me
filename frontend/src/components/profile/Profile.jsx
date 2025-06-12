import Header from "../header/Header";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";
import './profile.css'

const Profile = () => {
    const { user, isLoggedIn, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && !isLoggedIn) {
            navigate('/login');
        }
    }, [navigate, loading, isLoggedIn])

    const [profile, setProfile] = useState({
      gender: '',
      interests: [],
      location: '',
      age: '',
      searchRadius: '',
    });

    useEffect(() => {
      const fetchProfile = async () => {
        const res = await fetch(`/users/${user.id}/bio`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
        });
        const data = await res.json();
        setProfile(data);
      };

      fetchProfile();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const response = await fetch(`/users/${user.id}/bio`, {
                method: 'PUT',
                headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('authToken')}`,
            },

            body: JSON.stringify(profile),
        });

        if (response.ok) {
          alert('Profile updated!');
        } else {
          alert('Failed to update profile');
        }
    };

    if (loading) {
        return <div className="loading-spinner">Loading...</div>;
    }

    return (
      <div className="formDiv">
        <Header></Header>
        <h1>{user.id}</h1>

        <form onSubmit={handleSubmit}>
          <label>
            Gender:
            <input
              type="text"
              value={profile.gender}
              onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
            />
          </label>

          <label>
            Age:
            <input
              type="number"
              value={profile.age}
              onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) })}
            />
          </label>

          <label>
            Interests (comma separated):
            <input
              type="text"
              value={profile.interests.join(', ')}
              onChange={(e) =>
                setProfile({ ...profile, interests: e.target.value.split(',').map(i => i.trim()) })
              }
            />
          </label>
              
          <label>
            Location:
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            />
          </label>
              
          <label>
            Search Radius (km):
            <input
              type="number"
              value={profile.searchRadius}
              onChange={(e) => setProfile({ ...profile, searchRadius: parseInt(e.target.value) })}
            />
          </label>
          
          <button type="submit">Save</button>
        </form>
      </div>
    );
};

export default Profile;