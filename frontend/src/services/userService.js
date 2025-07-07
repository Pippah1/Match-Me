import api from "./api";

export const fetchUser = async () => {
  try {
    const response = await api.get('/me');
    return response.data;
  } catch (error) {
    console.error("Fetching user failed: ", error);
    throw error;
  }
}

export const fetchUserProfile = async () => {
  try {
    const response = await api.get('/me/profile');
    return response.data;
  } catch (error) {
    console.error("Fetching user profile failed: ", error);
    throw error;
  }
}

export const fetchUserBio = async () => {
  try {
    const response = await api.get('/me/bio');
    return response.data;
  } catch (error) {
    console.error("Fetching bio failed: ", error);
    throw error;
  }
}

export const fetchUserPreferences = async () => {
  try {
    const response = await api.get('/me/preferences');
    return response.data;
  } catch (error) {
    console.error("Fetching bio failed: ", error);
    throw error;
  }
}

export const fetchRecommendations = async () => {
  try {
    const response = await api.get('/recommendations');
    return response.data;
  } catch (error) {
    console.error("Fetching recommendations failed: ", error);
    throw error;
  }
}

export const fetchOtherUser = async (id) => {
  try {
    const response = await api.get(`/users/${id}`);
    return response.data;
  } catch (error) {
    console.error("Fetching user failed: ", error);
    throw error;
  }
}

export const fetchOtherUserBio = async (id) => {
  try {
    const response = await api.get(`/users/${id}/bio`);
    return response.data;
  } catch (error) {
    console.error("Fetching bio failed: ", error);
    throw error;
  }
}

export const fetchOtherUserProfile = async (id) => {
  try {
    const response = await api.get(`/users/${id}/profile`);
    return response.data;
  } catch (error) {
    console.error("Fetching bio failed: ", error);
    throw error;
  }
}


//FOR TESTING HERE ONLY
export const fetchUsers = async (token) => {
  const response = await fetch("http://localhost:8081/all", {
  });

  if (!response.ok) {
    throw new Error("Fetching users failed");
  }

  return response.json();
};