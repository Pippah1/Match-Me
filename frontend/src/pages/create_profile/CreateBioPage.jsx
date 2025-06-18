import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router";

export const CreateBioPage = () => {
    const [gender, setGender] = useState("");
    const [age, setAge] = useState("");
    const [error, setError] = useState("");

    const { token, user, logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!gender || !age) {
            setError("Please fill out all fields.");
            return;
        } else if (age < 0 || age > 100) {
            setError("Please select an age between 0 or 100");
            return;
        }

        try {
            const userId = user.userId;
            const response = await fetch(`http://localhost:8081/users/${userId}/bio`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ gender, age: Number(age) }),
            });

            if (!response.ok) {
                const errorMessage = await response.text();
                throw new Error(`Failed to create bio: ${errorMessage}`);
            }
        
            await response.json();
            navigate("/");
        } catch (err) {
            setError("An unexpected error occurred: " + err.message);
        }
    };

    return (
        <div>
            <h1>Create bio</h1>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <form onSubmit={handleSubmit}>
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

export default CreateBioPage;