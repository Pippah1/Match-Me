const API_BASE = 'http://localhost:8081/api';
const PROFILE_API = `${API_BASE}/profile`;

const apiRequest = async (endpoint, method, data = null, useBaseApi = false) => {
  const baseUrl = useBaseApi ? API_BASE : PROFILE_API;
  const url = `${baseUrl}${endpoint}`;
  const headers = {};

  const token = localStorage.getItem('authToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Only set content type to JSON if not FormData
  if (data && !(data instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const options = { method, headers };
  if (data) {
    if (data instanceof FormData) {
      options.body = data;
    } else {
      options.body = JSON.stringify(data);
    }
  }

  const response = await fetch(url, options);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw { response: { status: response.status, data: errorData } };
  }
  return await response.json();
};

// Get all profiles for swiping
export const fetchProfiles = async () => apiRequest('/all', 'GET');

// Fetch user data
export const fetchUser = async (id) => apiRequest(`/users/${id}`, 'GET', null, true);
export const fetchUserProfile = async (id) => apiRequest(`/users/${id}/profile`, 'GET', null, true);
export const fetchUserBio = async (id) => apiRequest(`/users/${id}/bio`, 'GET', null, true);

// Fetch current user data
export const fetchCurrentUser = async () => apiRequest('/users/me', 'GET');
export const fetchCurrentUserProfile = async () => apiRequest('/users/me/profile', 'GET');
export const fetchCurrentUserBio = async () => apiRequest('/users/me/bio', 'GET');

// Legacy endpoints
export const fetchProfile = async (id) => apiRequest(`/${id}`, 'GET');
export const updateProfile = async (data) => apiRequest('/me', 'PUT', data);

// Get recommendations
export const fetchRecommendations = async () => apiRequest('/recommendations', 'GET', null, true);

// Get connections/matches
export const fetchConnections = async () => {
  try {
    return await apiRequest('/connections', 'GET', null, true);
  } catch (error) {
    console.error('Error fetching connections:', error);
    // Return empty array instead of throwing to make handling easier
    return [];
  }
};

// Save a new connection (match) with another user
export const createConnection = async (userId) => {
  try {
    return await apiRequest('/connections', 'POST', { id: userId }, true);
  } catch (error) {
    console.error('Error creating connection:', error);
    return null;
  }
};

// Image upload and management
export const uploadProfileImage = async (imageData) => {
  const formData = new FormData();
  
  // Convert base64 to blob if it's base64 data
  if (imageData.startsWith('data:image')) {
    const byteString = atob(imageData.split(',')[1]);
    const mimeString = imageData.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    
    const blob = new Blob([ab], { type: mimeString });
    formData.append('image', blob, 'image.jpg');
  } else {
    formData.append('imageUrl', imageData);
  }
  
  return apiRequest('/me/images', 'POST', formData);
};

// Function to remove an image
export const removeProfileImage = async (imageUrl) => {
  return apiRequest('/me/images', 'DELETE', { imageUrl });
};

export default { 
  fetchProfiles, 
  fetchProfile, 
  updateProfile, 
  uploadProfileImage, 
  removeProfileImage,
  fetchUser,
  fetchUserProfile,
  fetchUserBio,
  fetchCurrentUser,
  fetchCurrentUserProfile,
  fetchCurrentUserBio,
  fetchRecommendations,
  fetchConnections
};