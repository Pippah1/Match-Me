import { useState, useEffect } from 'react';
import './styles/App.css';
import Footer from './components/footer/footer.jsx';
import AuthContainer from './components/auth/AuthContainer';
import ProfileCarousel from './components/carousel/ProfileCarousel';
import UserActions from './components/user/UserActions';
import { getCurrentUser, logoutUser } from './components/service/authService.js'; // Fix the path
import { useNavigate } from 'react-router';
import useAuthCheck from './components/auth//AuthChecker.jsx';

// Import the images directly
import user1 from './images/user1.jpg';
import user2 from './images/user2.jpg';
import user3 from './images/user3.jpg';
import user4 from './images/user4.jpg';
import user5 from './images/user5.jpg';

const images = [user1, user2, user3, user4, user5];

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Check if user is logged in on app load
  useAuthCheck({ setUser, setIsLoggedIn, setLoading });

  useEffect(() => {
    if (!loading && isLoggedIn) {
      navigate('/');
    }
  }, [navigate, loading, isLoggedIn])

  const handleAccountButtonClick = () => {
    if (isLoggedIn) {
      // Handle profile view
      alert('Profile view functionality coming soon!');
    } else {
      setShowAuth(true);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    setShowAuth(false);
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
