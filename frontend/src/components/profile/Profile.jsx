import Header from "../header/Header";
import { useState, useEffect } from "react";
import useAuthCheck from '../auth/AuthChecker';
import { useNavigate } from "react-router";
import { fetchProfile, updateProfile, uploadProfileImage, removeProfileImage } from '../service/profileService';
import ImageDropZone from './ImageDropZone';
import '../../styles/Profile.css';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('');

    const navigate = useNavigate();

    useAuthCheck({ setUser, setIsLoggedIn, setLoading });

    useEffect(() => {
        if (!loading && !isLoggedIn) {
            navigate('/login');
        }
    }, [navigate, loading, isLoggedIn])

    const [bio, setBio] = useState('');
    const [age, setAge] = useState('');
    const [location, setLocation] = useState('');
    const [pictures, setPictures] = useState([]);

    useEffect(() => {
        if (user) {
            fetchProfile(user.id).then(data => {
                setBio(data.bio || '');
                setAge(data.age || '');
                setLocation(data.location || '');
                setPictures(data.pictures || []);
            }).catch(error => {
                console.error('Failed to fetch profile:', error);
            });
        }
    }, [user]);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateProfile({ 
                bio, 
                age: age ? parseInt(age) : null, 
                location, 
                pictures 
            });
            alert('Profile updated successfully!');
        } catch (error) {
            console.error('Failed to update profile:', error);
            alert('Failed to update profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };    const handleImageUpload = async (imageData) => {
        // Check if we've reached the maximum number of pictures (10)
        if (pictures.length >= 10) {
            setUploadStatus('Maximum of 10 pictures allowed. Please remove an image first.');
            setTimeout(() => setUploadStatus(''), 3000);
            return;
        }
        
        setUploadStatus('Uploading image...');
        try {
            const result = await uploadProfileImage(imageData);
            if (result && result.imageUrl) {
                setPictures([...pictures, result.imageUrl]);
                setUploadStatus('Image uploaded successfully!');
                setTimeout(() => setUploadStatus(''), 3000);
            }
        } catch (error) {
            console.error('Failed to upload image:', error);
            setUploadStatus('Failed to upload image. Please try again.');
            setTimeout(() => setUploadStatus(''), 3000);
        }
    };

    const handleRemoveImage = async (imageUrl) => {
        try {
            await removeProfileImage(imageUrl);
            setPictures(pictures.filter(url => url !== imageUrl));
        } catch (error) {
            console.error('Failed to remove image:', error);
            alert('Failed to remove image. Please try again.');
        }
    };

    if (loading) {
        return <div className="loading-spinner">Loading...</div>;
    }

    return (
        <>
            <Header></Header>
            <div className="profile-container">
                <h2>Edit Your Profile</h2>
                <div className="profile-form">
                    <div className="form-section">
                        <h3>Basic Information</h3>
                        <label>Bio
                            <textarea 
                                value={bio} 
                                onChange={e => setBio(e.target.value)} 
                                placeholder="Write something about yourself..."
                            />
                        </label>
                        <label>Age
                            <input 
                                type="number" 
                                value={age} 
                                onChange={e => setAge(e.target.value)} 
                                placeholder="Your age"
                            />
                        </label>
                        <label>Location
                            <input 
                                value={location} 
                                onChange={e => setLocation(e.target.value)} 
                                placeholder="Where are you from?"
                            />
                        </label>
                    </div>
                    
                    <div className="form-section">
                        <h3>Profile Pictures</h3>
                        <p className="section-desc">Drag and drop images to add them to your profile</p>
                        
                        <div className="image-gallery">
                            {pictures.map((url, index) => (
                                <div key={index} className="image-item">
                                    <img src={url} alt={`Profile ${index + 1}`} />
                                    <button 
                                        className="remove-button"
                                        onClick={() => handleRemoveImage(url)}
                                        title="Remove image"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                        
                        {uploadStatus && <p className="upload-status">{uploadStatus}</p>}
                          <ImageDropZone onImageUpload={handleImageUpload} />
                        <p className="info-text">Add up to 10 profile pictures to increase your chances of getting matches ({pictures.length}/10)</p>
                    </div>
                    
                    <button 
                        className="save-button" 
                        onClick={handleSave}
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                </div>
            </div>
        </>
    );
};

export default Profile;