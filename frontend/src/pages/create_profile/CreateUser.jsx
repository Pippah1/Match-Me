import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router";
import api from "../../services/api";

export const CreateUser = () => {
    const [gender, setGender] = useState("");
    const [age, setAge] = useState("");
    const [languages, setLanguages] = useState([]);
    const [interests, setInterests] = useState([]);
    const [county, setCounty] = useState("");
    const [aboutMe, setAboutMe] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState("");

    const { token, user, logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmitBio = async (e) => {
        e.preventDefault();

        if (!gender || !age || !languages || !interests || !county) {
            setError("Please fill out all fields.");
            return;
        }

        try {
            const data = {
                gender: gender,
                age: age,
                languages: languages,
                interests: interests,
                county: county
            };

            const response = await api.post('/bio', data);

            response.data
            navigate("/complete-preferences")
        } catch (error) {
            console.error("Creating bio failed: ", error);
            throw error;
        }
    }

    const handleSubmitProfile = async (e) => {
        try {
            await api.post('/profile', { aboutMe })

            if (selectedFile) {
                const formData = new FormData();
                formData.append("file", selectedFile);

                await api.post('/profile-picture', dataData, {
                    headers: {"Content-Type": "multipart/form-data"},
                });
            };
        } catch (error) {
            console.error("Creating profile failed: ", error);
            throw error;
        }
    }

    return (
        <div>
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


                <button type="submit">Submit</button>
            </form>

            <form onSubmit={handleSubmitProfile}>
                <input 
                    type="text"
                    id="aboutMe"
                    value={aboutMe}
                    onChange={e => {setAboutMe(e.target.value)}}
                /> <br />

                <input 
                    type="file"
                    id="pictureFile"
                    accept="image/*"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                />

                <button type="submit">Submit</button>
            </form>

            {error && <p style={{ color: "red" }}>{error}</p>}
            <button onClick={logout}>logout</button>
        </div>
    )
}

export default CreateUser;