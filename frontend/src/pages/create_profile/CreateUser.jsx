import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router";
import api from "../../services/api";

export const CreateUser = () => {
    const [gender, setGender] = useState("");
    const [age, setAge] = useState("");
    const [error, setError] = useState("");

    const { token, user, logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmitBio = async (e) => {
        e.preventDefault();

        if (!gender || !age) {
            setError("Please fill out all fields.");
            return;
        } else if (age < 0 || age > 150) {
            setError("Please select an age between 0 or 150");
            return;
        }

        try {
            const response = api.post('/bio', {
                gender: 'gender',
                age: 'age',
                languages: 'languages',
                interests: 'interests',
                count: 'county'
            })

            (await response).data
            navigate("/complete-preferences")
        } catch (error) {
            console.error("Creating bio and finishing profile failed: ", error);
            throw error;
        }
    }

    const handleSubmitProfile = async (e) => {
        //about me and profile picture here
    }

    return (
        <div>
            <h1>Create bio</h1>

            {error && <p style={{ color: "red" }}>{error}</p>}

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
                <input type="number" id="age" value={age} onChange={e => {setAge(e.target.value)}}/> <br />


                <button type="submit">Submit</button>
            </form>

            <button onClick={logout}>logout</button>
        </div>
    )
}

export default CreateUser;