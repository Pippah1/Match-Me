// Change the API URL to use relative paths (will be proxied by Vite)
const API_URL = 'http://localhost:8081/api/auth';

// Helper function for API requests using fetch
const apiRequest = async (endpoint, method, data = null) => {
  const url = `${API_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
  };
  
  const token = localStorage.getItem('authToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const options = {
    method,
    headers,
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  const response = await fetch(url, options);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw { 
      response: { 
        status: response.status, 
        data: errorData 
      } 
    };
  }
  
  return await response.json();
};

// Login user
export const loginUser = async (email, password) => {
  try {
    return await apiRequest('/login', 'POST', { email, password });
  } catch (error) {
    throw error;
  }
};

// Register user
export const registerUser = async (username, email, password) => {
  try {
    return await apiRequest('/register', 'POST', { username, email, password });
  } catch (error) {
    throw error;
  }
};

// Get current user
export const getCurrentUser = async () => {
  try {
    return await apiRequest('/me', 'GET');
  } catch (error) {
    throw error;
  }
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

export default {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser
};
