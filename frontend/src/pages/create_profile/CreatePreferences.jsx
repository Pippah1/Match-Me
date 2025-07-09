import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router";
import api from "../../services/api";
import { interests } from "../../variables/interests";
import { languages } from "../../variables/languages";
import { county } from "../../variables/county";
import Select from "react-select";

export const CreatePreferences = () => {
    const [preferredGender, setPreferredGender] = useState("");
    const [lowestAge, setLowestAge] = useState("");
    const [highestAge, setHighestAge] = useState("");
    const [preferredLanguages, setPreferredLanguages] = useState([]);
    const [preferredInterests, setPreferredInterests] = useState([]);
    const [preferredCounty, setPreferredCounty] = useState("");
    const [error, setError] = useState("");

    const { logout } = useAuth();

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!preferredGender || !lowestAge || !highestAge || preferredLanguages.length === 0 || preferredInterests.length === 0 || !preferredCounty) {
            setError("Please fill out all fields");
            return;
        } //vaja lisada juurde et monesi asju oleks mitu!!!!!!!!!

        try {
            const data = {
              preferredGender: preferredGender.toUpperCase(),
              lowestAge: parseInt(lowestAge),
              highestAge: parseInt(highestAge),
              preferredLanguages: preferredLanguages.map(language => language.value.toUpperCase()),
              preferredInterests: preferredInterests.map(interest => interest.value.toUpperCase()),
              preferredCounty: preferredCounty.toUpperCase()
            }

            console.log(data);
            await api.post('/preferences', data);
            navigate("/me")
        } catch (error) {
            console.error("Creating preferences failed: ", error);
            throw error;
        }
    }

    return (
        <div>
            <h1>Create preferences</h1>

            <form onSubmit={handleSubmit}>
                <fieldset>
                <legend>Select preferred gender</legend>

                    <input
                        type="radio"
                        id="male"
                        name="gender"
                        value="male"
                        checked={preferredGender === "male"}
                        onChange={(e) => setPreferredGender(e.target.value)}
                    />
                    <label htmlFor="male">Male</label>

                    <input
                        type="radio"
                        id="female"
                        name="gender"
                        value="female"
                        checked={preferredGender === "female"}
                        onChange={(e) => setPreferredGender(e.target.value)}
                    />
                    <label htmlFor="female">Female</label>
                </fieldset>

                <label htmlFor="lowestAge">Lowest preferred age</label><br />
                <input type="number" id="lowestAge" value={lowestAge} 
                onChange={e => {setLowestAge(e.target.value)}} min={18} max={150}/> <br />

                <label htmlFor="highestAge">Highest preferred age</label><br />
                <input type="number" id="highestAge" value={highestAge} 
                onChange={e => {setHighestAge(e.target.value)}} min={18} max={150}/> <br />

                <label htmlFor="languages">Select preferred languages</label><br />
                <Select
                  id="languages"
                  options={languages}
                  isMulti
                  value={preferredLanguages}
                  onChange={(selected) => setPreferredLanguages(selected)}
                />

                <label htmlFor="interests">Select preferred interests</label><br />
                <Select
                  id="interests"
                  options={interests}
                  isMulti
                  value={preferredInterests}
                  onChange={(selected) => setPreferredInterests(selected)}
                />

                <label htmlFor="county">County</label><br />
                <select
                  id="county"
                  value={preferredCounty}
                  onChange={(e) => setPreferredCounty(e.target.value)}
                >
                  <option value="">Select a county</option>
                  {county.map((countyOption, index) => (
                    <option key={index} value={countyOption}>
                      {countyOption}
                    </option>
                  ))}
                </select> <br />

                <button type="submit">Submit</button>
            </form>

            {error && <p style={{ color: "red" }}>{error}</p>}
            <button onClick={logout}>logout</button>
        </div>
    )
}

export default CreatePreferences;


//private Gender preferredGender;
//private Integer lowestAge;
//private Integer highestAge;)
//private List<String> preferredLanguages;
//private List<Interests> preferredInterests;
//private County preferredCounty;