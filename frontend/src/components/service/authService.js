// Use a consistent API URL format across services
const API_URL = 'http://localhost:8081/api/auth';

// Helper function for API requests using fetch
export const apiRequest = async (endpoint, method, data = null) => {
  const url = `${API_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
  };
  
  const token = localStorage.getItem('authToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log('Auth token found, added to request headers');
  } else {
    console.log('No auth token found');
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
    // If the auth endpoint fails, try the new users endpoint
    try {
      const userApiRequest = await fetch('http://localhost:8081/api/users/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      
      if (!userApiRequest.ok) {
        throw new Error('Failed to get current user');
      }
      
      const userData = await userApiRequest.json();
      return { user: userData };
    } catch (userApiError) {
      throw error; // Throw the original error if the fallback also fails
    }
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
  logoutUser,
  apiRequest
};