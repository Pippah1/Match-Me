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

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    useEffect(() => {
        if (currentUser) {
            console.log("Connecting WebSocket with userId:", currentUser.id);
            webSocketService.connect(currentUser.id);
        }
    }, [currentUser]);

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

                    const aiResponseData = await aiBotService.getBotResponse(
                        lastUserMessage?.content || "Hello!",
                        conversationHistory,
                        otherUser?.username || '' 
                    );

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

                        setTimeout(() => {
                            const followUpMessage = {
                                senderId: parseInt(userId),
                                receiverId: currentUser.id,
                                content: aiResponseData.followUp,
                                timestamp: new Date().toISOString()
                            };

                            setMessages(prev => [...prev, followUpMessage]);
                            saveBotMessage(followUpMessage);
                        }, 1500);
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
        const fetchData = async (page = 0, size = 20) => {
            try {
                setLoading(true);

                const currentUserRes = await api.get('/me');
                setCurrentUser(currentUserRes.data);

                const otherUserRes = await api.get(`/users/${userId}`);
                const otherUserData = otherUserRes.data;
                
                setOtherUser(otherUserData);

                
                const chatRes = await api.get(`/chat/${userId}?page=${page}&size=${size}`);
                
                setMessages(chatRes.data.content);
                console.log(chatRes.data)

                markMessagesAsRead(userId);

                console.log('Is bot user?', otherUserData?.username?.includes('_bot_'));

                setCurrentPage(page);
                setTotalPages(chatRes.data.totalPages);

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

    const loadMoreMessages = async () => {
        if (currentPage + 1 >= totalPages) return;

        setLoadingMore(true);
        try {
            const nextPage = currentPage + 1;
            const res = await api.get(`/chat/${userId}?page=${nextPage}&size=20`);

            // Prepend older messages at the top of the list:
            setMessages(prevMessages => [...res.data.content, ...prevMessages]);
            setCurrentPage(nextPage);
        } catch (error) {
            console.error('Failed to load more messages', error);
        } finally {
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        if (!currentUser) return;

        const unsubscribeMessages = webSocketService.subscribe('message', (message) => {

            if (message.senderId === parseInt(userId)) {
                setMessages(prev => [...prev, message]);

                markMessagesAsRead(userId);
            }
        });

        const unsubscribeTyping = webSocketService.subscribe('typing', (indicator) => {
            if (indicator.senderId === parseInt(userId)) {
                setIsTyping(indicator.typing);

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

            setMessages(prev => [...prev, message]);
            setNewMessage('');

            webSocketService.sendMessage(parseInt(userId), message.content);

            await api.post('/chat/save', message);

            await simulateBotResponse();

        } catch (error) {
            console.error('Error sending message:', error);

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
        
      const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      };
      
      return date.toLocaleString(undefined, options);
    };

    const handleInputChange = (e) => {
        setNewMessage(e.target.value);

        if (currentUser && userId) {
            webSocketService.sendTypingIndicator(parseInt(userId), true);
        }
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

                    {currentPage + 1 < totalPages && (
                        <button onClick={loadMoreMessages} disabled={loadingMore}>
                            {loadingMore ? 'Loading...' : 'Load older messages'}
                        </button>
                    )}

                    <form onSubmit={sendMessage} className="chat-input-form">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={handleInputChange}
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