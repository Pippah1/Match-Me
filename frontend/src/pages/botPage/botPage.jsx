import { useState } from "react";
import { useNavigate } from "react-router";
import api from "../../services/api";

const CreateBotsPage = () => {
  const [count, setCount] = useState(1);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleCreateBots = async () => {
    try {
      const response = await api.post(`/bots/${count}`);
      if (response.data = true) {
        setMessage("Succesfully created " + count + " bots");
      } else {
        setMessage("Failed to create bot accounts");
      }
    } catch (error) {
      setMessage(error.response?.data || "Failed to create bots");
    }
  };

  return (
    <div>
      <h1>Create Bots</h1>
      <input
        type="number"
        id="bots"
        min={1}
        max={200}
        value={count}
        onChange={(e) => setCount(parseInt(e.target.value, 10))}
      />
      <button onClick={handleCreateBots}>Create</button>

      {message && <p>{message}</p>}

      <button onClick={() => navigate("/")}>Back to main</button>
    </div>
  );
};

export default CreateBotsPage;