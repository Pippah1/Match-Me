import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);

  // Check if user is logged in on initial load
  useEffect(() => {
    // This would normally verify the token with the backend
    const checkLoggedIn = () => {
      if (token) {
        // For now, just consider having a token as being logged in
        setCurrentUser({ id: "placeholder" });
      }
    };
    
    checkLoggedIn();
  }, [token]);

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

  // Mock logout function
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setCurrentUser(null);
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
