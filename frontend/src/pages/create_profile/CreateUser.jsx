import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { interests as interestsOptions} from "../../variables/interests";
import { languages as languagesOptions} from "../../variables/languages";
import { county as countyOptions} from "../../variables/county";
import Select from "react-select";

export const CreateUser = () => {
    const [gender, setGender] = useState("");
    const [age, setAge] = useState("");
    const [languages, setLanguages] = useState([]);
    const [interests, setInterests] = useState([]);
    const [county, setCounty] = useState("");
    const [aboutMe, setAboutMe] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [formCount, setFormCount] = useState(1);

    const { logout } = useAuth();
    const navigate = useNavigate();

    const customSelectStyles = {
        control: (provided) => ({
            ...provided,
            backgroundColor: 'var(--secondary-black)',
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

    const handleSubmitBio = async (e) => {
        e.preventDefault();
        setError("");

        if (!gender || !age || !languages?.length || !interests?.length || !county) {
            setError("Please fill out all fields.");
            return;
        }

        if (parseInt(age) < 18) {
            setError("You must be at least 18 years old to use this platform.");
            return;
        }

        const data = {
            gender: gender.toUpperCase(),
            age: parseInt(age),
            languages: languages.map(language => language.value.toUpperCase()),
            interests: interests.map(interest => interest.value.toUpperCase()),
            county: county.toUpperCase()
        };

        try {
            setLoading(true);
            await api.post('/bio', data);
            setFormCount(2);
            setError("");
        } catch (error) {
            console.error("Creating bio failed: ", error);
            setError("Failed to create profile. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitProfile = async (e) => {
        e.preventDefault();
        setError("");
        
        if (!aboutMe.trim()) {
            setError("Please tell us about yourself.");
            return;
        }

        try {
            setLoading(true);
            await api.post('/profile', { aboutMe: aboutMe.trim() });

            if (selectedFile) {
                const formData = new FormData();
                formData.append("file", selectedFile);

                await api.patch('/profile-picture', formData, {
                    headers: {"Content-Type": "multipart/form-data"},
                });
            }

            navigate('/complete-preferences');
        } catch (error) {
            console.error("Creating profile failed: ", error);
            setError("Failed to create profile. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError("File size must be less than 5MB.");
                return;
            }
            // Check file type
            if (!file.type.startsWith('image/')) {
                setError("Please select an image file.");
                return;
            }
            setSelectedFile(file);
            setError("");
        }
    };

    return (
        <div className="app-container">
            <div className="main-content" style={{ minHeight: '100vh', paddingTop: '2rem' }}>
                <div className="page-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    
                    {formCount === 1 && (
                        <div className="fade-in">
                            <div className="text-center mb-4">
                                <h1>Complete Your Profile</h1>
                                <p className="text-gray">Step 1 of 3: Basic Information</p>
                                <div style={{ 
                                    width: '100%', 
                                    height: '4px', 
                                    background: 'var(--tertiary-black)', 
                                    borderRadius: '2px',
                                    margin: '1rem 0'
                                }}>
                                    <div style={{ 
                                        width: '33%', 
                                        height: '100%', 
                                        background: 'var(--primary-yellow)', 
                                        borderRadius: '2px',
                                        transition: 'width 0.3s ease'
                                    }}></div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmitBio}>
                                <div className="form-group">
                                    <label className="form-label">Gender *</label>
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
                                    <label htmlFor="age" className="form-label">Age *</label>
                                    <input 
                                        type="number" 
                                        id="age" 
                                        className="form-input"
                                        value={age} 
                                        onChange={e => setAge(e.target.value)} 
                                        min={18} 
                                        max={150}
                                        placeholder="Enter your age"
                                        disabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="languages" className="form-label">Languages *</label>
                                    <Select
                                        id="languages"
                                        options={languagesOptions}
                                        isMulti
                                        value={languages}
                                        onChange={(selected) => setLanguages(selected)}
                                        placeholder="Select languages you speak"
                                        styles={customSelectStyles}
                                        isDisabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="interests" className="form-label">Interests *</label>
                                    <Select
                                        id="interests"
                                        options={interestsOptions}
                                        isMulti
                                        value={interests}
                                        onChange={(selected) => setInterests(selected)}
                                        placeholder="Select your interests"
                                        styles={customSelectStyles}
                                        isDisabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="county" className="form-label">County *</label>
                                    <select
                                        id="county"
                                        className="form-input"
                                        value={county}
                                        onChange={(e) => setCounty(e.target.value)}
                                        disabled={loading}
                                    >
                                        <option value="">Select your county</option>
                                        {countyOptions.map((countyOption, index) => (
                                            <option key={index} value={countyOption}>
                                                {countyOption}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {error && (
                                    <div className="error-message">{error}</div>
                                )}

                                <div className="form-actions">
                                    <button type="button" className="ghost" onClick={logout}>
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={loading || !gender || !age || !languages?.length || !interests?.length || !county}
                                        className="btn-icon"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                                                Saving...
                                            </>
                                        ) : (
                                            'Next Step →'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {formCount === 2 && (
                        <div className="fade-in">
                            <div className="text-center mb-4">
                                <h1>Tell Us About Yourself</h1>
                                <p className="text-gray">Step 2 of 3: Profile Details</p>
                                <div style={{ 
                                    width: '100%', 
                                    height: '4px', 
                                    background: 'var(--tertiary-black)', 
                                    borderRadius: '2px',
                                    margin: '1rem 0'
                                }}>
                                    <div style={{ 
                                        width: '66%', 
                                        height: '100%', 
                                        background: 'var(--primary-yellow)', 
                                        borderRadius: '2px',
                                        transition: 'width 0.3s ease'
                                    }}></div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmitProfile}>
                                <div className="form-group">
                                    <label htmlFor="aboutMe" className="form-label">About Me *</label>
                                    <textarea 
                                        id="aboutMe"
                                        className="form-input"
                                        value={aboutMe}
                                        placeholder="Tell others about yourself, your hobbies, what you're looking for..."
                                        onChange={e => setAboutMe(e.target.value)}
                                        rows={5}
                                        maxLength={500}
                                        disabled={loading}
                                        style={{ resize: 'vertical', minHeight: '120px' }}
                                    />
                                    <p className="text-gray" style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                                        {aboutMe.length}/500 characters
                                    </p>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="pictureFile" className="form-label">Profile Picture (Optional)</label>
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
                                    </div>
                                </div>

                                {error && (
                                    <div className="error-message">{error}</div>
                                )}

                                <div className="form-actions">
                                    <button 
                                        type="button" 
                                        className="ghost" 
                                        onClick={() => setFormCount(1)}
                                        disabled={loading}
                                    >
                                        ← Back
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={loading || !aboutMe.trim()}
                                        className="btn-icon"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                                                Creating Profile...
                                            </>
                                        ) : (
                                            'Complete Profile 🎉'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default CreateUser;