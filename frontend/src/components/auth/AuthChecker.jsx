import { useEffect } from 'react';
import { getCurrentUser, logoutUser } from '../service/authService';

const useAuthCheck = ({ setUser, setIsLoggedIn, setLoading }) => {
      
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
          }
        }
        setLoading(false);
      };    
      checkLoginStatus();
    }, [setIsLoggedIn, setLoading, setUser]);
};

export default useAuthCheck;