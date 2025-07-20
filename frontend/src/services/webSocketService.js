import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

// STOMP WebSocket service for real-time features
class WebSocketService {
    constructor() {
        this.stompClient = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectInterval = 5000;
        this.subscribers = new Map();
        this.userId = null;
        this.isConnected = false;
    }

    connect(userId) {
        if (this.stompClient && this.stompClient.connected) {
            return;
        }

        this.userId = userId;

        try {
            const socket = new SockJS('http://localhost:8081/ws');
            this.stompClient = Stomp.over(socket);
            
            // Disable debug messages
            this.stompClient.debug = null;

            // Get JWT token for authentication
            const token = localStorage.getItem('token');
            const headers = {};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            this.stompClient.connect(
                headers,
                (frame) => {
                    console.log('WebSocket connected:', frame);
                    this.isConnected = true;
                    this.reconnectAttempts = 0;
                    
                    // Subscribe to user's personal queue
                    this.stompClient.subscribe(`/user/${userId}/queue/messages`, (message) => {
                        const data = JSON.parse(message.body);
                        this.notifySubscribers('message', data);
                    });

                    this.stompClient.subscribe(`/user/${userId}/queue/typing`, (message) => {
                        const data = JSON.parse(message.body);
                        this.notifySubscribers('typing', data);
                    });

                    // Subscribe to status updates for this user
                    this.stompClient.subscribe(`/topic/status/${userId}`, (message) => {
                        const data = JSON.parse(message.body);
                        this.notifySubscribers('status', data);
                    });
                },
                (error) => {
                    console.error('WebSocket error:', error);
                    this.isConnected = false;
                    this.attemptReconnect(userId);
                }
            );
        } catch (error) {
            console.error('Error connecting to WebSocket:', error);
        }
    }

    disconnect() {
        if (this.stompClient) {
            this.stompClient.disconnect();
            this.stompClient = null;
        }
        this.isConnected = false;
        this.userId = null;
        this.subscribers.clear();
    }

    subscribe(eventType, callback) {
        if (!this.subscribers.has(eventType)) {
            this.subscribers.set(eventType, []);
        }
        this.subscribers.get(eventType).push(callback);

        // Return unsubscribe function
        return () => {
            const callbacks = this.subscribers.get(eventType);
            if (callbacks) {
                const index = callbacks.indexOf(callback);
                if (index > -1) {
                    callbacks.splice(index, 1);
                }
            }
        };
    }

    notifySubscribers(eventType, data) {
        const callbacks = this.subscribers.get(eventType);
        if (callbacks) {
            callbacks.forEach(callback => callback(data));
        }
    }

    attemptReconnect(userId) {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
                console.log(`Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
                this.connect(userId);
            }, this.reconnectInterval);
        }
    }

    sendMessage(receiverId, content) {
        if (this.stompClient && this.stompClient.connected) {
            const message = {
                receiverId: receiverId,
                content: content,
                timestamp: new Date().toISOString()
            };
            this.stompClient.send('/app/chat', {}, JSON.stringify(message));
        }
    }

    sendTypingIndicator(receiverId, isTyping) {
        if (this.stompClient && this.stompClient.connected) {
            const indicator = {
                senderId: this.userId,
                receiverId: receiverId,
                typing: isTyping
            };
            this.stompClient.send('/app/typing', {}, JSON.stringify(indicator));
        }
    }
}

export const webSocketService = new WebSocketService();
