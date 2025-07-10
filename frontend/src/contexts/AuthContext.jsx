import { createContext, useContext, useEffect, useState } from "react";
import { loginRequest } from "../services/authService";
import { fetchUser } from "../services/userService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (token) {
            const fetchMe = async () => {
                try {
                    const res = await fetchUser();
                    setUser(res);
                } catch (error) {
                    console.log(error);
                    logout();
                }
            };

            fetchMe();
        }

    }, [token]);

    const login = async (email, password) => {
        try {
            const data = await loginRequest(email, password);
            setToken(data.token);
            localStorage.setItem("token", data.token);

            const userData = await fetchUser();
            setUser(userData);

            console.log("login successful");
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
        <AuthContext.Provider value={{token, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);