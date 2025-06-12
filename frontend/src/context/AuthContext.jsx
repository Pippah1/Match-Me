import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Use authToken from localStorage instead of 'token'
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('authToken') || null);
  const [loading, setLoading] = useState(false);

  // Check if user is logged in on initial load
  useEffect(() => {
    // Check if user data exists in localStorage
    const checkLoggedIn = () => {
      const savedUser = localStorage.getItem('user');
      const authToken = localStorage.getItem('authToken');
      
      if (authToken && savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
          setToken(authToken);
        } catch (e) {
          console.error('Error parsing user data:', e);
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
        }
      }
    };
    
    checkLoggedIn();
  }, []);

  // Mock login function (to be replaced with actual API calls)
  const login = async (email, password) => {
    // This would be an API call in a real app
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockToken = "mock-jwt-token";
      setToken(mockToken);
      setCurrentUser({ id: "placeholder", email });
      localStorage.setItem('token', mockToken);
    } finally {
      setLoading(false);
    }
  };
  // Logout function
  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setToken(null);
    setCurrentUser(null);
    // Redirect to login page
    window.location.href = '/login';
  };

  // Check if user is logged in
  const isAuthenticated = () => {
    return !!currentUser;
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      login,
      logout,
      isAuthenticated,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
