import { useEffect } from 'react';
import { getCurrentUser, logoutUser } from '../service/authService';
import { useNavigate } from 'react-router-dom';

const useAuthCheck = ({ setUser, setIsLoggedIn, setLoading }) => {
    const navigate = useNavigate();
      
    useEffect(() => {
      const checkLoginStatus = async () => {
        const token = localStorage.getItem('authToken');
        if (token) {
          try {
            const userData = await getCurrentUser();
            setUser(userData.user);
            setIsLoggedIn(true);
          } catch (err) {
            console.error('Auth token validation failed:', err);
            logoutUser();
            // Redirect to login page
            navigate('/login');
          }
        }
        setLoading(false);
      };    
      checkLoginStatus();
    }, [setIsLoggedIn, setLoading, setUser, navigate]);
};

export default useAuthCheck;