import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/header/Header';
import TypingIndicator from '../../components/TypingIndicator';
import { useUserStatus, useUnreadMessages } from '../../hooks/useUserStatus';
import OnlineStatusIndicator from '../../components/OnlineStatusIndicator/OnlineStatusIndicator';
import { webSocketService } from '../../services/webSocketService';
import api from '../../services/api';
import aiBotService from '../../services/enhancedAiBotService';
import './ChatPage.css';

const ChatPage = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [otherUser, setOtherUser] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isTyping, setIsTyping] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [isUserTyping, setIsUserTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const { isOnline } = useUserStatus(userId);
    const { markMessagesAsRead } = useUnreadMessages();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Handle typing indicators (keep active until send)
    const handleInputChange = (e) => {
        setNewMessage(e.target.value);
        // Send typing indicator on every keystroke
        webSocketService.sendTypingIndicator(parseInt(userId), true);
        // Clear previous timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        // Schedule stop typing after inactivity
        typingTimeoutRef.current = setTimeout(() => {
            webSocketService.sendTypingIndicator(parseInt(userId), false);
        }, 2000); // 2 seconds of inactivity
    };

    // Cleanup typing timeout on unmount
    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const simulateBotResponse = async () => {

        if (!otherUser?.username?.includes('_bot_')) return;

        setIsTyping(true);

        try {

            const userMessages = messages.filter(msg => msg.senderId === currentUser.id);
            const lastUserMessage = userMessages[userMessages.length - 1];

            const conversationHistory = messages.slice(-10).map(msg => ({
                role: msg.senderId === currentUser.id ? 'user' : 'assistant',
                content: msg.content
            }));

            const delay = Math.random() * 6000 + 2000;

            setTimeout(async () => {
                try {

                    console.log('🧠 Requesting LLM response...');
                    const aiResponseData = await aiBotService.getBotResponse(
                        lastUserMessage?.content || "Hello!",
                        conversationHistory,
                        otherUser?.username || '' // Pass bot username for personality
                    );

                    console.log('✅ Received LLM response:', aiResponseData);

                    const responseText = typeof aiResponseData === 'string' ? aiResponseData : aiResponseData.response;

                    const botMessage = {
                        senderId: parseInt(userId),
                        receiverId: currentUser.id,
                        content: responseText,
                        timestamp: new Date().toISOString()
                    };

                    setMessages(prev => [...prev, botMessage]);

                    saveBotMessage(botMessage);

                    if (aiResponseData.hasFollowUp && aiResponseData.followUp) {
                        console.log('📨 Sending follow-up response...');
                        setTimeout(() => {
                            const followUpMessage = {
                                senderId: parseInt(userId),
                                receiverId: currentUser.id,
                                content: aiResponseData.followUp,
                                timestamp: new Date().toISOString()
                            };

                            setMessages(prev => [...prev, followUpMessage]);
                            saveBotMessage(followUpMessage);
                        }, 1500); // 1.5 second delay for follow-up
                    }

                } catch (error) {
                    console.error('❌ Error getting LLM response:', error);

                    const errorMessage = {
                        senderId: parseInt(userId),
                        receiverId: currentUser.id,
                        content: "Sorry, I'm having trouble thinking clearly right now. The AI is still loading... Give me a moment! 🤖💭",
                        timestamp: new Date().toISOString()
                    };
                    setMessages(prev => [...prev, errorMessage]);
                    saveBotMessage(errorMessage);
                }

                setIsTyping(false);
            }, delay);

        } catch (error) {
            console.error('Error in bot response:', error);
            setIsTyping(false);
        }
    };

    const saveBotMessage = async (message) => {
        try {
            console.log('Saving bot message:', message);
            const response = await api.post('/chat/save-bot', message);
            console.log('Bot message saved successfully:', response.data);
        } catch (error) {
            console.error('Error saving bot message:', error.response?.data || error.message);

        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                console.log('Attempting to load chat for userId:', userId);

                console.log('Fetching current user...');
                const currentUserRes = await api.get('/me');
                console.log('Current user data:', currentUserRes.data);
                setCurrentUser(currentUserRes.data);

                console.log('Fetching other user info for userId:', userId);
                const otherUserRes = await api.get(`/users/${userId}`);
                const otherUserData = otherUserRes.data;
                console.log('Other user data:', otherUserData);
                setOtherUser(otherUserData);

                console.log('Fetching chat history...');
                const chatRes = await api.get(`/chat/${userId}`);
                console.log('Chat history:', chatRes.data);
                setMessages(chatRes.data);

                markMessagesAsRead(userId);

                console.log('Is bot user?', otherUserData?.username?.includes('_bot_'));

            } catch (error) {
                console.error('Error fetching chat data:', error);
                console.error('Error details:', {
                    message: error.message,
                    response: error.response?.data,
                    status: error.response?.status
                });
                alert(`Failed to load chat: ${error.response?.data?.message || error.message}`);
                navigate('/connections');
            } finally {
                setLoading(false);
            }
        };

        if (userId) {
            console.log('UserId is available, fetching data...');
            fetchData();
        } else {
            console.error('No userId provided, redirecting to connections');
            navigate('/connections');
        }
    }, [userId, navigate]);

    useEffect(() => {
        if (!currentUser) return;

        // Connect to WebSocket when component mounts
        webSocketService.connect(currentUser.id);

        const unsubscribeMessages = webSocketService.subscribe('message', (message) => {
            console.log('Received real-time message:', message);
            
            if (message.senderId === parseInt(userId)) {
                setMessages(prev => {
                    // Check if message already exists to prevent duplicates
                    const messageExists = prev.some(msg => 
                        msg.senderId === message.senderId && 
                        msg.content === message.content &&
                        Math.abs(new Date(msg.timestamp) - new Date(message.timestamp)) < 1000
                    );
                    
                    if (!messageExists) {
                        return [...prev, message];
                    }
                    return prev;
                });

                markMessagesAsRead(userId);
            }
        });

        const unsubscribeTyping = webSocketService.subscribe('typing', (indicator) => {
            console.log('Received typing indicator:', indicator);
            // Show bubble only when remote user is typing
            if (indicator.senderId !== currentUser.id) {
                console.log('Remote user typing:', indicator.typing);
                setIsTyping(indicator.typing);
            }
        });

        const unsubscribeStatus = webSocketService.subscribe('status', (status) => {
            console.log('Received status update:', status);
            // Status updates are handled by the useUserStatus hook
        });

        return () => {
            unsubscribeMessages();
            unsubscribeTyping();
            unsubscribeStatus();
        };
    }, [currentUser, userId, markMessagesAsRead]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);

        const messageContent = newMessage.trim();
        const message = {
            senderId: currentUser.id,
            receiverId: parseInt(userId),
            content: messageContent,
            timestamp: new Date().toISOString()
        };

        try {
            // Add message to local state immediately for instant feedback
            setMessages(prev => [...prev, message]);
            setNewMessage('');

            // Send via WebSocket for real-time delivery
            webSocketService.sendMessage(parseInt(userId), messageContent);

            // Save to database
            await api.post('/chat/save', message);

            // Trigger bot response if applicable
            await simulateBotResponse();

        } catch (error) {
            console.error('Error sending message:', error);

            // Remove message from local state if save failed
            setMessages(prev => prev.filter(msg => 
                !(msg.senderId === currentUser.id && 
                  msg.content === messageContent && 
                  msg.timestamp === message.timestamp)
            ));
            
            // Show error message
            alert('Failed to send message. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="app-container">
                <Header />
                <main className="main-content">
                    <div className="loading-spinner">Loading chat...</div>
                </main>
            </div>
        );
    }

    return (
        <div className="app-container">
            <Header />
            <main className="main-content">
                <div className="chat-container">
                    <div className="chat-header">
                        <button 
                            onClick={() => navigate('/connections')} 
                            className="back-button"
                        >
                            ← Back
                        </button>
                        <div className="chat-user-info">
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                                <img 
                                    src={otherUser?.profilePic} 
                                    alt={otherUser?.username}
                                    className="chat-avatar"
                                />
                                <OnlineStatusIndicator isOnline={isOnline} size="small" />
                            </div>
                            <div>
                                <span className="chat-username">{otherUser?.username}</span>
                                {isOnline && <div className="online-status-text">Online</div>}
                            </div>
                        </div>
                    </div>

                    <div className="chat-messages">
                        {messages.length === 0 ? (
                            <div className="no-messages">
                                <p>No messages yet. Start the conversation!</p>
                            </div>
                        ) : (
                            messages.map((message, index) => (
                                <div 
                                    key={index} 
                                    className={`message ${message.senderId === currentUser.id ? 'sent' : 'received'}`}
                                >
                                    <div className="message-content">
                                        {message.content}
                                    </div>
                                    <div className="message-time">
                                        {formatTime(message.timestamp)}
                                    </div>
                                </div>
                            ))
                        )}

                        {isTyping && (
                            <TypingIndicator username={otherUser?.username} />
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={sendMessage} className="chat-input-form">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={handleInputChange}
                            placeholder="Type a message..."
                            className="chat-input"
                            disabled={isSending}
                        />
                        <button 
                            type="submit" 
                            className="chat-send-button"
                            disabled={isSending || !newMessage.trim()}
                        >
                            {isSending ? 'Sending...' : 'Send'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ChatPage;
