import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

class WebSocketService {
    constructor() {
        this.client = null;
        this.subscribers = new Map();
        this.userId = null;
    }

    connect(userId) {
        if (this.client && this.client.active) {
            console.log("Already connected");
            return;
        }

        this.userId = userId;

        this.client = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8081/ws'),
            reconnectDelay: 5000, // built-in auto-reconnect
            debug: (str) => console.log(str),
            connectHeaders: {
                Authorization: `Bearer ${localStorage.getItem('token') || ''}`
            },
            onConnect: (frame) => {
                console.log('WebSocket connected:', frame);
                this.subscribeToTopics(userId);
            },
            onStompError: (frame) => {
                console.error('STOMP error:', frame);
            },
            onWebSocketError: (event) => {
                console.error('WebSocket error:', event);
            }
        });

        this.client.activate();
    }

    subscribeToTopics(userId) {
        this.client.subscribe(`/user/${userId}/queue/messages`, (message) => {
            
            const data = JSON.parse(message.body);
            this.notifySubscribers('message', data);
        });

        this.client.subscribe(`/user/${userId}/queue/typing`, (message) => {
            const data = JSON.parse(message.body);
            this.notifySubscribers('typing', data);
        });

        this.client.subscribe(`/topic/status/${userId}`, (message) => {
            const data = JSON.parse(message.body);
            this.notifySubscribers('status', data);
        });
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            this.client = null;
        }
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

    sendMessage(receiverId, content) {
        if (this.client && this.client.connected) {
            console.log("now is good?")
            const message = {
                receiverId: receiverId,
                content: content,
                timestamp: new Date().toISOString()
            };
            this.client.publish({ destination: '/app/chat', body: JSON.stringify(message) });
        }
    }

    sendTypingIndicator(receiverId, isTyping) {
        if (this.client && this.client.connected) {
            const indicator = {
                senderId: this.userId,
                receiverId: receiverId,
                typing: isTyping
            };
            this.client.publish({ destination: '/app/typing', body: JSON.stringify(indicator) });
        }
    }
}

export const webSocketService = new WebSocketService();