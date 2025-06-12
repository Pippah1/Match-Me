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
    console.log('Registering user:', { username, email });
    // Using fetch directly to have more control over the request
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Registration failed:', errorData);
      throw { 
        response: { 
          status: response.status, 
          data: errorData 
        } 
      };
    }
    
    const data = await response.json();
    console.log('Registration successful');
    return data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

// Get current user
export const getCurrentUser = async () => {
  const token = localStorage.getItem('authToken');
  
  if (!token) {
    throw new Error('No auth token found');
  }
  
  try {
    // First try the auth endpoint
    try {
      return await apiRequest('/me', 'GET');
    } catch (authError) {
      console.log('Auth endpoint failed, trying users endpoint');
    }
    
    // If auth endpoint fails, try users endpoint
    const userResponse = await fetch('http://localhost:8081/api/users/me', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!userResponse.ok) {
      const errorData = await userResponse.json().catch(() => ({}));
      console.error('Users endpoint failed:', errorData);
      throw new Error('Failed to validate user session');
    }
    
    const userData = await userResponse.json();
    return { user: userData };
  } catch (error) {
    console.error('All authentication endpoints failed');
    // Clear invalid tokens
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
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
  logoutUser,
  apiRequest
};