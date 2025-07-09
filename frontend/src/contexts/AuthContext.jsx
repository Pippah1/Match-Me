import { createContext, useContext, useEffect, useState } from "react";
import { loginRequest } from "../services/authService";
import { fetchUser, fetchUserBio } from "../services/userService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [userBio, setUserBio] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMe = async () => {
            try {
                const res = await fetchUser();
                setUser(res);
            } catch (error) {
                console.log(error);
                if (error.response && error.response.status === 401) {
                    logout();
                }
            }
        };

        const fetchMeBio = async () => {
            try {
                const res = await fetchUserBio();
                setUserBio(res);
                
            } catch (error) {
                console.log(error);
                if (error.response && error.response.status === 401) {
                    logout();
                }
            }
        };

        const init = async () => {
            if (token) {
                await fetchMe();
                await fetchMeBio();
            }
            setLoading(false);
        };

        init();
    }, [token]);

    const login = async (email, password) => {
        try {
            const data = await loginRequest(email, password);
            setToken(data.token);
            localStorage.setItem("token", data.token);

            const userData = await fetchUser();
            setUser(userData);

            const bioData = await fetchUserBio();
            setUserBio(bioData);

            console.log("login successful");
        } catch (err) {
            console.error("Login error:", err);
            throw err;
        }
    };


    const logout = () => {
        setToken(null);
        setUser(null);
        setUserBio(null);
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{token, user, userBio, login, logout, loading}}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);