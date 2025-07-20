import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router";
import api from "../../services/api";
import { interests } from "../../variables/interests";
import { languages } from "../../variables/languages";
import Select from "react-select";

export const CreatePreferences = () => {
    const [preferredGender, setPreferredGender] = useState("");
    const [lowestAge, setLowestAge] = useState("");
    const [highestAge, setHighestAge] = useState("");
    const [preferredLanguages, setPreferredLanguages] = useState([]);
    const [preferredInterests, setPreferredInterests] = useState([]);
    const [preferredDistanceKm, setPreferredDistanceKm] = useState(0);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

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

    const validateForm = () => {
        if (!preferredGender || !lowestAge || !highestAge || preferredLanguages.length === 0 || preferredInterests.length === 0 || !preferredDistanceKm) {
            setError("Please fill out all fields");
            return false;
        }

        const lowest = parseInt(lowestAge);
        const highest = parseInt(highestAge);
        const distance = parseInt(preferredDistanceKm);


        if (lowest < 18) {
            setError("Minimum age must be at least 18");
            return false;
        }

        if (highest > 150) {
            setError("Maximum age cannot exceed 150");
            return false;
        }

        if (lowest > highest) {
            setError("Minimum age cannot be higher than maximum age");
            return false;
        }

        if (highest - lowest < 1) {
            setError("Age range must be at least 1 year");
            return false;
        }

        if (distance < 1 || distance > 500) {
            setError("Preferred distance must be between 1 and 500 km");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);
            const data = {
                preferredGender: preferredGender.toUpperCase(),
                lowestAge: parseInt(lowestAge),
                highestAge: parseInt(highestAge),
                preferredLanguages: preferredLanguages.map(language => language.value.toUpperCase()),
                preferredInterests: preferredInterests.map(interest => interest.value.toUpperCase()),
                preferredDistanceKm: parseInt(preferredDistanceKm)
            };

            await api.post('/preferences', data);
            navigate("/");
        } catch (error) {
            console.error("Creating preferences failed: ", error);
            setError("Failed to save preferences. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleAgeChange = (type, value) => {
        const age = parseInt(value);
        if (type === 'lowest') {
            setLowestAge(value);
            // Auto-adjust highest age if it becomes invalid
            if (highestAge && age > parseInt(highestAge)) {
                setHighestAge((age + 5).toString());
            }
        } else {
            setHighestAge(value);
            // Auto-adjust lowest age if it becomes invalid
            if (lowestAge && age < parseInt(lowestAge)) {
                setLowestAge((Math.max(18, age - 5)).toString());
            }
        }
    };

    return (
        <div className="app-container">
            <div className="main-content" style={{ minHeight: '100vh', paddingTop: '2rem' }}>
                <div className="page-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <div className="fade-in">
                        <div className="text-center mb-4">
                            <h1>Set Your Preferences 🎯</h1>
                            <p className="text-gray">Step 3 of 3: Tell us who you'd like to meet</p>
                            <div style={{ 
                                width: '100%', 
                                height: '4px', 
                                background: 'var(--tertiary-black)', 
                                borderRadius: '2px',
                                margin: '1rem 0'
                            }}>
                                <div style={{ 
                                    width: '100%', 
                                    height: '100%', 
                                    background: 'var(--primary-yellow)', 
                                    borderRadius: '2px',
                                    transition: 'width 0.3s ease'
                                }}></div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Preferred Gender *</label>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                        <input
                                            type="radio"
                                            name="preferredGender"
                                            value="male"
                                            checked={preferredGender === "male"}
                                            onChange={(e) => setPreferredGender(e.target.value)}
                                            style={{ accentColor: 'var(--primary-yellow)' }}
                                            disabled={loading}
                                        />
                                        Male
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                        <input
                                            type="radio"
                                            name="preferredGender"
                                            value="female"
                                            checked={preferredGender === "female"}
                                            onChange={(e) => setPreferredGender(e.target.value)}
                                            style={{ accentColor: 'var(--primary-yellow)' }}
                                            disabled={loading}
                                        />
                                        Female
                                    </label>
                                </div>
                            </div>

                            <div className="grid grid-2">
                                <div className="form-group">
                                    <label htmlFor="lowestAge" className="form-label">Minimum Age *</label>
                                    <input 
                                        type="number" 
                                        id="lowestAge" 
                                        className="form-input"
                                        value={lowestAge} 
                                        onChange={e => handleAgeChange('lowest', e.target.value)} 
                                        min={18} 
                                        max={150}
                                        placeholder="18"
                                        disabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="highestAge" className="form-label">Maximum Age *</label>
                                    <input 
                                        type="number" 
                                        id="highestAge" 
                                        className="form-input"
                                        value={highestAge} 
                                        onChange={e => handleAgeChange('highest', e.target.value)} 
                                        min={18} 
                                        max={150}
                                        placeholder="65"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {lowestAge && highestAge && (
                                <div style={{ 
                                    background: 'var(--tertiary-black)', 
                                    padding: '1rem', 
                                    borderRadius: 'var(--border-radius)',
                                    marginBottom: '1.5rem',
                                    textAlign: 'center'
                                }}>
                                    <p className="text-yellow" style={{ margin: 0, fontWeight: '600' }}>
                                        You'll see people aged {lowestAge} - {highestAge} years old
                                    </p>
                                </div>
                            )}

                            <div className="form-group">
                                <label htmlFor="languages" className="form-label">Preferred Languages *</label>
                                <Select
                                    id="languages"
                                    options={languages}
                                    isMulti
                                    value={preferredLanguages}
                                    onChange={(selected) => setPreferredLanguages(selected)}
                                    placeholder="Select languages you'd like them to speak"
                                    styles={customSelectStyles}
                                    isDisabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="interests" className="form-label">Preferred Interests *</label>
                                <Select
                                    id="interests"
                                    options={interests}
                                    isMulti
                                    value={preferredInterests}
                                    onChange={(selected) => setPreferredInterests(selected)}
                                    placeholder="Select interests you'd like them to have"
                                    styles={customSelectStyles}
                                    isDisabled={loading}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="preferredDistanceKm" className="form-label">Preferred Distance (km) *</label>
                                <input
                                    type="number"
                                    id="preferredDistanceKm"
                                    className="form-input"
                                    value={preferredDistanceKm}
                                    onChange={(e) => setPreferredDistanceKm(e.target.value)}
                                    min="1"
                                    max="500"
                                    disabled={loading}
                                    placeholder="Enter preferred distance in km"
                                />
                            </div>

                            {error && (
                                <div className="error-message">{error}</div>
                            )}

                            <div className="form-actions">
                                <button type="button" className="ghost" onClick={logout} disabled={loading}>
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={loading || !preferredGender || !lowestAge || !highestAge || preferredLanguages.length === 0 || preferredInterests.length === 0 || !preferredDistanceKm}
                                    className="btn-icon"
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                                            Saving Preferences...
                                        </>
                                    ) : (
                                        <>
                                            🚀 Complete Setup
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        <div className="card mt-4">
                            <h3 className="text-yellow mb-3">Why Set Preferences? 🤔</h3>
                            <div className="flex flex-col gap-3">
                                <div className="info-item">
                                    <span className="info-label">🎯 Better Matches:</span>
                                    <span className="info-value">Find people who fit what you're looking for</span>
                                </div>
                                <div className="info-item">
                                    <span className="info-label">⚡ Save Time:</span>
                                    <span className="info-value">Skip profiles that aren't compatible</span>
                                </div>
                                <div className="info-item">
                                    <span className="info-label">🔄 Always Changeable:</span>
                                    <span className="info-value">Update your preferences anytime in settings</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CreatePreferences;