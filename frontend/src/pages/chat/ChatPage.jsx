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
    const messagesEndRef = useRef(null);
    const { isOnline } = useUserStatus(userId);
    const { markMessagesAsRead } = useUnreadMessages();

    // Bot response messages
    const botResponses = [
        "That's interesting! Tell me more about it.",
        "I see! How does that make you feel?",
        "That sounds exciting! What's your favorite part?",
        "I understand. Can you share more details?",
        "Wow, that's cool! I'd love to hear more.",
        "That's a great point! What made you think of that?",
        "Interesting perspective! I hadn't thought of it that way.",
        "Thanks for sharing! What else would you like to talk about?",
        "That's fascinating! How did you get into that?",
        "I appreciate you telling me this. What's next for you?",
        "That sounds like a great experience! Would you do it again?",
        "I can relate to that! It's something many people think about.",
        "That's a unique way to look at it! I like your thinking.",
        "Thanks for the insight! What's been on your mind lately?",
        "That's wonderful! It's great to meet someone with similar interests."
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Function to simulate bot response
    const simulateBotResponse = async () => {
        // Check if the other user is a bot (assuming bots have usernames ending with _bot_)
        if (!otherUser?.username?.includes('_bot_')) return;

        setIsTyping(true);
        
        try {
            // Get the last user message for context
            const userMessages = messages.filter(msg => msg.senderId === currentUser.id);
            const lastUserMessage = userMessages[userMessages.length - 1];
            
            // Prepare conversation history for AI context
            const conversationHistory = messages.slice(-10).map(msg => ({
                role: msg.senderId === currentUser.id ? 'user' : 'assistant',
                content: msg.content
            }));

            // Random delay between 2-8 seconds for more realistic typing
            const delay = Math.random() * 6000 + 2000;
            
            setTimeout(async () => {
                try {
                    // Get AI response with personality - ONLY LLM RESPONSES
                    console.log('🧠 Requesting LLM response...');
                    const aiResponseData = await aiBotService.getBotResponse(
                        lastUserMessage?.content || "Hello!",
                        conversationHistory,
                        otherUser?.username || '' // Pass bot username for personality
                    );

                    console.log('✅ Received LLM response:', aiResponseData);

                    // Handle the response (could be string or object with follow-up)
                    const responseText = typeof aiResponseData === 'string' ? aiResponseData : aiResponseData.response;
                    
                    const botMessage = {
                        senderId: parseInt(userId),
                        receiverId: currentUser.id,
                        content: responseText,
                        timestamp: new Date().toISOString()
                    };

                    setMessages(prev => [...prev, botMessage]);
                    
                    // Save bot message to backend
                    saveBotMessage(botMessage);
                    
                    // If there's a follow-up response, send it after a short delay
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
                    
                    // Show error message instead of fallback - NO FALLBACKS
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
            // Optionally remove the message from UI if save failed
            // setMessages(prev => prev.filter(msg => msg !== message));
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                
                console.log('Attempting to load chat for userId:', userId);
                
                // Get current user
                console.log('Fetching current user...');
                const currentUserRes = await api.get('/me');
                console.log('Current user data:', currentUserRes.data);
                setCurrentUser(currentUserRes.data);
                
                // Get other user info
                console.log('Fetching other user info for userId:', userId);
                const otherUserRes = await api.get(`/users/${userId}`);
                const otherUserData = otherUserRes.data;
                console.log('Other user data:', otherUserData);
                setOtherUser(otherUserData);
                
                // Get chat history
                console.log('Fetching chat history...');
                const chatRes = await api.get(`/chat/${userId}`);
                console.log('Chat history:', chatRes.data);
                setMessages(chatRes.data);
                
                // Mark messages from this user as read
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

    // WebSocket real-time message listening
    useEffect(() => {
        if (!currentUser) return;

        // Subscribe to incoming messages
        const unsubscribeMessages = webSocketService.subscribe('message', (message) => {
            // Only add messages from the current chat partner
            if (message.senderId === parseInt(userId)) {
                setMessages(prev => [...prev, message]);
                // Automatically mark as read since user is viewing the chat
                markMessagesAsRead(userId);
            }
        });

        // Subscribe to typing indicators
        const unsubscribeTyping = webSocketService.subscribe('typing', (indicator) => {
            if (indicator.senderId === parseInt(userId)) {
                setIsTyping(indicator.typing);
                // Clear typing after 3 seconds if still showing
                if (indicator.typing) {
                    setTimeout(() => setIsTyping(false), 3000);
                }
            }
        });

        return () => {
            unsubscribeMessages();
            unsubscribeTyping();
        };
    }, [currentUser, userId, markMessagesAsRead]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);

        try {
            const message = {
                senderId: currentUser.id,
                receiverId: parseInt(userId),
                content: newMessage.trim(),
                timestamp: new Date().toISOString()
            };

            // Add message to local state immediately for better UX
            setMessages(prev => [...prev, message]);
            setNewMessage('');

            // Send via WebSocket for real-time delivery
            webSocketService.sendMessage(parseInt(userId), message.content);

            // Save message to backend for persistence
            await api.post('/chat/save', message);

            // Trigger bot response if chatting with a bot
            await simulateBotResponse();

        } catch (error) {
            console.error('Error sending message:', error);
            // Remove message from local state if sending failed
            setMessages(prev => prev.filter(msg => 
                !(msg.senderId === currentUser.id && 
                  msg.content === message.content && 
                  msg.timestamp === message.timestamp)
            ));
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
                        
                        {/* Enhanced typing indicator */}
                        {isTyping && (
                            <TypingIndicator username={otherUser?.username} />
                        )}
                        
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={sendMessage} className="chat-input-form">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="chat-input"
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
