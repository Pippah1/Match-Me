import { createContext, useContext, useEffect, useState } from "react";
import { loginRequest } from "../services/authService";
import { fetchUserProfile } from "../services/userService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (token) {
            fetch("http://localhost:8081/me", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then(res => res.json())
            .then(data => setUser(data))
            .catch(() => {
                setToken(null);
                localStorage.removeItem("token")
            });
        }
    }, [token]);

    const login = async (email, password) => {
        try {
            const data = await loginRequest(email, password);
            setToken(data.token);
            localStorage.setItem("token", data.token);

            const userData = await fetchUserProfile(data.token);
            setUser(userData);
            
            console.log("login succesfull");
        } catch (err) {
            console.error("Login error:", err);
            throw err;
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{token, user, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);