import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/header/Header";
import api from "../../services/api";

const CreateBotsPage = () => {
  const [count, setCount] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleCreateBots = async () => {
    try {
      setLoading(true);
      setMessage("");
      setSuccess(false);
      
      const response = await api.post(`/bots/${count}`);
      if (response.data === true) {
        setMessage(`Successfully created ${count} bot${count > 1 ? 's' : ''}! 🤖`);
        setSuccess(true);
      } else {
        setMessage("Failed to create bot accounts. Please try again.");
        setSuccess(false);
      }
    } catch (error) {
      console.error("Error creating bots:", error);
      setMessage(error.response?.data || "Failed to create bots. Please try again.");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleCountChange = (e) => {
    const value = parseInt(e.target.value, 10);
    if (value >= 1 && value <= 200) {
      setCount(value);
    }
  };

  const presetCounts = [1, 5, 10, 25, 50, 100];

  return (
    <div className="app-container">
      <Header />
      
      <main className="main-content">
        <div className="page-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="card-header text-center">
            <h1 className="card-title">Create Bot Users 🤖</h1>
            <p className="text-gray">
              Generate AI bot users for testing and demo purposes. 
              These bots will have random profiles and can be used for testing the matching system.
            </p>
          </div>

          <div className="card">
            <div className="form-group">
              <label htmlFor="bots" className="form-label">
                Number of Bots to Create
              </label>
              <input
                type="number"
                id="bots"
                className="form-input"
                min={1}
                max={200}
                value={count}
                onChange={handleCountChange}
                placeholder="Enter number between 1-200"
                disabled={loading}
              />
              <p className="text-gray" style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                You can create between 1 and 200 bots at once.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Quick Select</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '0.5rem' }}>
                {presetCounts.map(preset => (
                  <button
                    key={preset}
                    type="button"
                    className={count === preset ? '' : 'ghost'}
                    onClick={() => setCount(preset)}
                    disabled={loading}
                    style={{ padding: '0.5rem', fontSize: '0.875rem' }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {message && (
              <div className={success ? 'success-message' : 'error-message'}>
                {message}
              </div>
            )}

            <div className="form-actions">
              <button 
                onClick={handleCreateBots}
                disabled={loading || count < 1 || count > 200}
                className="btn-icon"
                style={{ width: '100%' }}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '20px', height: '20px', margin: '0 8px 0 0' }}></div>
                    Creating {count} bot{count > 1 ? 's' : ''}...
                  </>
                ) : (
                  <>
                    🤖 Create {count} Bot{count > 1 ? 's' : ''}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="card" style={{ marginTop: '2rem' }}>
            <h3 className="text-yellow mb-3">What are Bot Users?</h3>
            <div className="flex flex-col gap-3">
              <div className="info-item">
                <span className="info-label">🎭 Random Profiles:</span>
                <span className="info-value">Each bot gets unique demographics and interests</span>
              </div>
              <div className="info-item">
                <span className="info-label">🎯 Testing:</span>
                <span className="info-value">Perfect for testing the recommendation algorithm</span>
              </div>
              <div className="info-item">
                <span className="info-label">📊 Demo Data:</span>
                <span className="info-value">Populate your app with sample users for demos</span>
              </div>
              <div className="info-item">
                <span className="info-label">🔄 Recommendations:</span>
                <span className="info-value">Bots can appear in your recommendations</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-4">
            <button 
              onClick={() => navigate("/")}
              className="secondary btn-icon"
            >
              🏠 Back to Home
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateBotsPage;