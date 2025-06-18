import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useNavigate } from "react-router";

export const CreateBioPage = () => {
    const [gender, setGender] = useState("");
    const [age, setAge] = useState("");

    const { token, user, login, logout } = useAuth();

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(gender);
        //need to finish this
    };

    return (
        <div>
            <h1>Create bio</h1>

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



                <button type="submit">Submit</button>
            </form>

            <button onClick={logout}>logout</button>
        </div>
    )
}

export default CreateBioPage;