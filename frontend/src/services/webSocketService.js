import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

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
        if (this.stompClient && this.stompClient.connected && this.userId === userId) {
            return Promise.resolve();
        }

        // Disconnect existing connection if connecting with different userId
        if (this.stompClient && this.userId !== userId) {
            this.disconnect();
        }

        this.userId = userId;

        return new Promise((resolve, reject) => {
            try {
                const socket = new SockJS('http://localhost:8081/ws');
                this.stompClient = Stomp.over(socket);

                // Disable debug logging
                this.stompClient.debug = () => {};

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

                        // Subscribe to message queue
                        this.stompClient.subscribe(`/user/queue/messages`, (message) => {
                            const data = JSON.parse(message.body);
                            console.log('Received message via WebSocket:', data);
                            this.notifySubscribers('message', data);
                        });

                        // Subscribe to typing indicators
                        this.stompClient.subscribe(`/user/queue/typing`, (message) => {
                            const data = JSON.parse(message.body);
                            console.log('Received typing indicator via WebSocket:', data);
                            this.notifySubscribers('typing', data);
                        });

                        // Subscribe to status updates
                        this.stompClient.subscribe(`/topic/status/${userId}`, (message) => {
                            const data = JSON.parse(message.body);
                            console.log('Received status update via WebSocket:', data);
                            this.notifySubscribers('status', data);
                        });

                        // Subscribe to global status broadcasts
                        this.stompClient.subscribe(`/topic/status`, (message) => {
                            const data = JSON.parse(message.body);
                            console.log('Received global status update via WebSocket:', data);
                            this.notifySubscribers('status', data);
                        });

                        resolve();
                    },
                    (error) => {
                        console.error('WebSocket error:', error);
                        this.isConnected = false;
                        this.attemptReconnect(userId);
                        reject(error);
                    }
                );
            } catch (error) {
                console.error('Error connecting to WebSocket:', error);
                reject(error);
            }
        });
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

            console.log("helloooooo")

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

            console.log("byeeeeeeeee")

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
