import api from './api';

class AIBotService {
    constructor() {
        // You'll need to add your OpenAI API key to the backend
        this.isEnabled = true;
    }

    async getBotResponse(userMessage, conversationHistory = []) {
        try {
            // Call your backend endpoint that communicates with OpenAI
            const response = await api.post('/api/bot/chat', {
                message: userMessage,
                history: conversationHistory.slice(-10) // Send last 10 messages for context
            });

            return response.data.response;
        } catch (error) {
            console.error('Error getting AI bot response:', error);
            
            // Fallback to predefined responses if AI service fails
            return this.getFallbackResponse(userMessage);
        }
    }

    getFallbackResponse(userMessage) {
        const fallbackResponses = [
            "That's really interesting! Tell me more about it.",
            "I see! How does that make you feel?",
            "That sounds exciting! What's your favorite part about that?",
            "I understand. Can you share more details?",
            "Wow, that's cool! I'd love to hear more.",
            "That's a great point! What made you think of that?",
            "Interesting perspective! I hadn't thought of it that way.",
            "Thanks for sharing! What else would you like to talk about?",
            "That's fascinating! How did you get into that?",
            "I appreciate you telling me this. What's been on your mind lately?",
            "That sounds like a great experience! Would you do it again?",
            "I can relate to that! It's something many people think about.",
            "That's a unique way to look at it! I like your thinking.",
            "Thanks for the insight! What's been inspiring you recently?",
            "That's wonderful! It's great to meet someone with such interests."
        ];

        // Simple keyword-based responses for better context
        const lowerMessage = userMessage.toLowerCase();
        
        if (lowerMessage.includes('hobby') || lowerMessage.includes('interest')) {
            return "That hobby sounds really interesting! How did you first get started with it?";
        }
        if (lowerMessage.includes('work') || lowerMessage.includes('job')) {
            return "Work can be quite the adventure! What do you enjoy most about what you do?";
        }
        if (lowerMessage.includes('music') || lowerMessage.includes('song')) {
            return "Music is such a great way to connect with people! What genre speaks to you the most?";
        }
        if (lowerMessage.includes('movie') || lowerMessage.includes('film')) {
            return "Movies are a great conversation starter! What's the last film that really impressed you?";
        }
        if (lowerMessage.includes('travel') || lowerMessage.includes('trip')) {
            return "Travel opens up so many possibilities! Where's the most memorable place you've been?";
        }

        // Return random response if no keywords match
        return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
    }

    // Generate contextual responses based on conversation history
    generateContextualPrompt(userMessage, history) {
        const context = history.length > 0 
            ? `Previous conversation context: ${history.map(msg => `${msg.role}: ${msg.content}`).join('\n')}\n\n`
            : '';

        return `${context}You are a friendly, engaging person on a dating app. You're having a conversation with someone you've matched with. 
        Respond to their message in a warm, interesting, and flirty way. Keep responses conversational and ask follow-up questions to keep the chat flowing.
        
        Their message: "${userMessage}"
        
        Your response:`;
    }
}

export default new AIBotService();
