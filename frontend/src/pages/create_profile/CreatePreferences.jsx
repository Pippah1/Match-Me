import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router";
import api from "../../services/api";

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

        if (!preferredGender || !lowestAge || !highestAge || !preferredLanguages || !preferredInterests || !preferredCounty) {
            setError("Please fill out all fields");
            return;
        } //vaja lisada juurde et monesi asju oleks mitu!!!!!!!!!

        try {
            const data = {
                preferredGender: preferredGender,
                lowestAge: lowestAge,
                highestAge: highestAge,
                preferredLanguages: preferredLanguages,
                preferredInterests: preferredInterests,
                preferredCounty: preferredCounty
            }

            const response = await api.post('/preferences', data);

            response.data
            navigate("/me")
        } catch (error) {
            console.error("Creating preferences failed: ", error);
            throw error;
        }
    }

    return (
        <div>
            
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