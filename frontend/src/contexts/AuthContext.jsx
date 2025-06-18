import { createContext, useContext, useEffect, useState } from "react";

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
            const response = await fetch("http://localhost:8081/login", {
                method: "POST",
                headers: { "Content-type": "application/json"},
                body: JSON.stringify({ email, password })
            })

            if (!response.ok) throw new Error("Login failed");

            const data = await response.json();
            setToken(data.token);
            localStorage.setItem("token", data.token);
        } catch (error) {
            console.error("Login error:", error);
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