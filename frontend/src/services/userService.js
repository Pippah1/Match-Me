export const fetchUserProfile = async (token) => {
  const response = await fetch("http://localhost:8081/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Fetching user failed");
  }

  return response.json();
};

export const fetchUserBio = async (token) => {
  const response = await fetch("http://localhost:8081/me/bio", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Fetching bio failed");
  }

  return response.json();
};


//FOR TESTING HERE ONLY
export const fetchUsers = async (token) => {
  const response = await fetch("http://localhost:8081/all", {
  });

  if (!response.ok) {
    throw new Error("Fetching users failed");
  }

  return response.json();
};