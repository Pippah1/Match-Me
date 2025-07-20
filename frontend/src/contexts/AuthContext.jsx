import { createContext, useContext, useEffect, useState } from "react";
import { loginRequest } from "../services/authService";
import { fetchUser } from "../services/userService";
import { webSocketService } from "../services/webSocketService";
import api from "../services/api";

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

                    if (res && res.id) {
                        console.log('Connecting to WebSocket for user:', res.id);
                        await webSocketService.connect(res.id);
                    }
                } catch (error) {
                    console.log('Error fetching user or connecting to WebSocket:', error);
                    logout();
                }
            };

            fetchMe();
        } else {
            // If no token, disconnect WebSocket and clear user
            webSocketService.disconnect();
            setUser(null);
        }

    }, [token]);

    const login = async (email, password) => {
        try {
            const data = await loginRequest(email, password);
            setToken(data.token);
            localStorage.setItem("token", data.token);

            const userData = await fetchUser();
            setUser(userData);

            // Connect to WebSocket immediately after successful login
            if (userData && userData.id) {
                console.log('Login successful, connecting to WebSocket for user:', userData.id);
                await webSocketService.connect(userData.id);
            }

            console.log("Login successful");
        } catch (err) {
            console.error("Login error:", err);
            throw err;
        }
    };

    const logout = async () => {
        console.log('🚪 AuthContext.logout() - Starting logout process');
        console.log('🚪 Current user before logout:', user);
        console.log('🚪 Current token exists:', !!token);

        if (token) {
            // Disconnect WebSocket to trigger offline status via STOMP disconnect event
            console.log('🔌 Disconnecting WebSocket to propagate offline status');
            webSocketService.disconnect();
            // Notify server of logout via HTTP
            try {
                console.log('🚪 Calling /user/logout API...');
                await api.post('/user/logout');
                console.log('✅ User logout API call successful');
            } catch (error) {
                console.error('❌ Error during logout API call:', error);
            }
        }

        // Cleanup local state
        console.log('🧹 Cleaning up: clearing local auth state');
        setToken(null);
        setUser(null);
        localStorage.removeItem("token");
        console.log('✅ Logout process completed');
    };

    return (
        <AuthContext.Provider value={{token, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
