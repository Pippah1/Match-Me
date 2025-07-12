import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router";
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
    const [formCount, setFormCount] = useState(1);

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleSubmitBio = async (e) => {
        e.preventDefault();

        if (!gender || !age || !languages || !interests || !county) {
            setError("Please fill out all fields.");
            return;
        } //vaja rohkem error checkamis värki

        const data = {
            gender: gender.toUpperCase(),
            age: parseInt(age),
            languages: languages.map(language => language.value.toUpperCase()),
            interests: interests.map(interest => interest.value.toUpperCase()),
            county: county.toUpperCase()
        };

        try {
            console.log(data);
            await api.post('/bio', data);
            setFormCount(2);
        } catch (error) {
            console.error("Creating bio failed: ", error);
            setError("Failed to create profile");
        }
    };

    const handleSubmitProfile = async (e) => {
        e.preventDefault();
        try {
            await api.post('/profile', { aboutMe })

            if (selectedFile) {
                const formData = new FormData();
                formData.append("file", selectedFile);

                await api.patch('/profile-picture', formData, {
                    headers: {"Content-Type": "multipart/form-data"},
                });
            };

            navigate('/complete-preferences')
        } catch (error) {
            console.error("Creating profile failed: ", error);
            setError("Failed to create profile");
        }
    }

    return (
        <div>
            {formCount === 1 && (
                <>
                    <h1>Create bio</h1>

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
                          <option value="">Select a county</option>
                          {countyOptions.map((countyOption, index) => (
                            <option key={index} value={countyOption}>
                              {countyOption}
                            </option>
                          ))}
                        </select> <br />

                        <button type="submit">Submit</button>
                    </form>
                    {error && <p style={{ color: "red" }}>{error}</p>}
                </>
            )}

            {formCount === 2 && (
                <>
                    <form onSubmit={handleSubmitProfile}>
                        <label htmlFor="aboutMe">About Me</label><br />
                        <input 
                            type="text"
                            id="aboutMe"
                            value={aboutMe}
                            placeholder="Tell us about yourself"
                            onChange={e => {setAboutMe(e.target.value)}}
                        /> <br />

                        <label htmlFor="pictureFile">Upload Profile Picture</label><br />
                        <input 
                            type="file"
                            id="pictureFile"
                            accept="image/*"
                            onChange={(e) => setSelectedFile(e.target.files[0])}
                        /> <br />

                        <button type="submit">Submit</button>
                    </form>

                    {error && <p style={{ color: "red" }}>{error}</p>}
                </>
            )}

            <button onClick={logout}>logout</button>
        </div>
    )
}

export default CreateUser;