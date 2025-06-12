import { useState, useEffect } from 'react';
import './styles/App.css';
import Footer from './components/footer/footer.jsx';
import AuthContainer from './components/auth/AuthContainer';
import ProfileCarousel from './components/carousel/ProfileCarousel';
import UserActions from './components/user/UserActions';
import { getCurrentUser, logoutUser } from './components/service/authService.js';
import { useNavigate } from 'react-router';
import { useAuth } from "./context/AuthContext";

// Import the images directly
import user1 from './images/user1.jpg';
import user2 from './images/user2.jpg';
import user3 from './images/user3.jpg';
import user4 from './images/user4.jpg';
import user5 from './images/user5.jpg';

const images = [user1, user2, user3, user4, user5];

const App = () => {
  const { user, setUser, isLoggedIn, setIsLoggedIn, loading } = useAuth();

  const [showAuth, setShowAuth] = useState(false);
  
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && isLoggedIn) {
      navigate('/');
    }
  }, [navigate, loading, isLoggedIn])

  const handleAccountButtonClick = () => {
    if (isLoggedIn) {
      navigate('/me');
    } else {
      setShowAuth(true);
    }
  };

  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    setShowAuth(false);
    setUser(userData);
    navigate('/');
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setIsLoggedIn(false);
    navigate('/login');
  };

  // Show loading state while checking authentication
  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }

  // Decide whether to show auth screen or main content
  if (showAuth) {
    return (
      <AuthContainer
        onLoginSuccess={handleLoginSuccess}
        onCancelAuth={() => setShowAuth(false)}
      />
    );
  }

  return (
    <div className="app-container">
      <h1>Start finding your hot single woman now!</h1>
      <ProfileCarousel images={images} />
      <UserActions
        isLoggedIn={isLoggedIn}
        user={user}
        onAccountClick={handleAccountButtonClick}
        onLogout={handleLogout}
      />
      <Footer />
    </div>
  );
};

export default App;
