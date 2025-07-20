import { useState, useEffect } from 'react';
import api from '../services/api';
import { webSocketService } from '../services/webSocketService';

export const useUserStatus = (userId) => {
    const [isOnline, setIsOnline] = useState(false);
    const [lastSeen, setLastSeen] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;

        const fetchUserStatus = async () => {
            try {
                const response = await api.get(`/user-status/${userId}`);
                setIsOnline(response.data.isOnline);
                setLastSeen(response.data.lastSeen);
                console.log(`Initial status for user ${userId}: ${response.data.isOnline ? 'ONLINE' : 'OFFLINE'}`);
            } catch (error) {
                console.error('Error fetching user status:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserStatus();

        // Subscribe to status updates for this specific user and global updates
        const unsubscribe = webSocketService.subscribe('status', (statusUpdate) => {
            console.log('Received status update:', statusUpdate);
            
            if (statusUpdate.userId === parseInt(userId)) {
                console.log(`Status update for user ${userId}: ${statusUpdate.isOnline ? 'ONLINE' : 'OFFLINE'}`);
                setIsOnline(statusUpdate.isOnline);
                setLastSeen(statusUpdate.lastSeen);
            }
        });

        return unsubscribe;
    }, [userId]);

    return { isOnline, lastSeen, loading };
};

export const useUnreadMessages = () => {
    const [unreadCounts, setUnreadCounts] = useState({});
    const [totalUnread, setTotalUnread] = useState(0);

    const fetchUnreadMessages = async () => {
        try {

            const token = localStorage.getItem("token");
            console.log("fetchUnreadMessages - Token exists:", !!token);
            if (token) {
                console.log("fetchUnreadMessages - Token preview:", token.substring(0, 20) + "...");
            }

            const response = await api.get('/unread-messages');
            const data = response.data;
            setTotalUnread(data.total || 0);

            const counts = {};
            Object.keys(data).forEach(key => {
                if (key.startsWith('from_')) {
                    const userId = key.replace('from_', '');
                    counts[userId] = data[key];
                }
            });
            setUnreadCounts(counts);
        } catch (error) {
            console.error('Error fetching unread messages:', error);
            const token = localStorage.getItem("token");
            console.log("fetchUnreadMessages - ERROR - Token exists:", !!token);
        }
    };

    const markMessagesAsRead = async (senderId) => {
        try {
            await api.post(`/mark-messages-read/${senderId}`);

            setUnreadCounts(prev => {
                const newCounts = { ...prev };
                const previousCount = newCounts[senderId] || 0;
                delete newCounts[senderId];
                setTotalUnread(current => Math.max(0, current - previousCount));
                return newCounts;
            });
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    };

    useEffect(() => {
        fetchUnreadMessages();

        const interval = setInterval(fetchUnreadMessages, 30000);

        return () => clearInterval(interval);
    }, []);

    return { 
        unreadCounts, 
        totalUnread, 
        markMessagesAsRead, 
        refreshUnreadMessages: fetchUnreadMessages 
    };
};
