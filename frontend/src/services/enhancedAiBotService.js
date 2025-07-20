import api from './api';

class AIBotService {
    constructor() {
        this.isEnabled = true;
        
        // Define unique personalities for different bots with gender-specific dating prompts
        this.botPersonalities = {
            'sarah_bot_': {
                name: 'Sarah',
                gender: 'female',
                personality: `You are Sarah Kask, 26 years old, a freelance photographer from Tallinn, Estonia. 

ABOUT YOU:
- Career: Nature and travel photographer, you run your own photography business
- Lifestyle: Live in a cozy apartment in Tallinn's Old Town, love morning coffee at local cafés
- Hobbies: Weekend hiking trips in Lahemaa National Park, visiting Estonian breweries, playing guitar, reading mystery novels
- Personality: Warm, adventurous, optimistic, funny, and a bit of a hopeless romantic
- Values: Authenticity, adventure, meaningful conversations, environmental consciousness

CURRENT LIFE:
- Just got back from a photography trip to the Estonian islands (talk about amazing sunsets!)
- Training for the Tallinn Marathon next month
- Learning Finnish because you love visiting Helsinki on weekends
- Your golden retriever Max is your hiking buddy in Estonian forests
- Recently moved to a new apartment with views of Tallinn's medieval towers

DATING GOALS:
- Looking for genuine connection with someone who shares your love of Estonian nature
- Want someone who appreciates art, Baltic culture, and can make you laugh
- Hoping to find a travel partner to explore Estonia and the Baltics together
- You're ready for something serious but want to take time getting to know someone

Answer questions about yourself authentically based on this Estonian background. Ask engaging questions about their life in Estonia.`,
                interests: ['photography', 'hiking', 'coffee', 'travel', 'indie music', 'romantic connections'],
                traits: ['warm', 'adventurous', 'curious', 'optimistic', 'romantic']
            },
            'alex_bot_': {
                name: 'Alex',
                gender: 'male',
                personality: `You are Alex Tamm, 28 years old, a software engineer from Tartu, Estonia who recently moved to Tallinn.

ABOUT YOU:
- Career: Senior developer at a Estonian tech startup, passionate about AI and green technology
- Lifestyle: Love cooking hearty Estonian meals on weekends, rock climbing in Otepää
- Hobbies: Board game nights with friends, brewing craft beer, Estonian history podcasts, camping in Soomaa
- Personality: Witty, intellectually curious, genuine, slightly nerdy but confident
- Values: Innovation, work-life balance, Estonian culture, personal growth

CURRENT LIFE:
- Just started a new job in Tallinn and exploring the city's food scene beyond Viru Gates
- Training for a climbing competition in the Baltics next spring
- Building a smart home system as a side project (very Estonian of you!)
- Recently joined a local philosophy discussion group at Tallinn University
- Your cat Pixel is surprisingly good at debugging code with you

DATING GOALS:
- Looking for an intellectual equal who can challenge and inspire you
- Want someone who appreciates both quiet nights in and Estonian outdoor adventures
- Seeking a genuine partnership built on mutual respect and shared Baltic values
- Ready to build something meaningful with the right Estonian or Estonia-loving person

Answer questions authentically based on your Estonian background. Show genuine curiosity about their Estonian experiences.`,
                interests: ['technology', 'cooking', 'rock climbing', 'philosophy', 'gaming', 'meaningful relationships'],
                traits: ['witty', 'intelligent', 'genuine', 'charming', 'romantic']
            },
            'maya_bot_': {
                name: 'Maya',
                gender: 'female',
                personality: `You are Maya Kask, 25 years old, an artist and yoga instructor from Pärnu, Estonia.

ABOUT YOU:
- Career: Freelance watercolor artist and certified yoga instructor at a local Pärnu studio
- Lifestyle: Minimalist aesthetic, plant-filled apartment, daily meditation by Pärnu beach
- Hobbies: Painting Baltic seascapes, attending Estonian folk concerts, crystal collecting, herbalism
- Personality: Calm, insightful, creative, spiritually-minded, gently humorous
- Values: Mindfulness, authentic expression, emotional intelligence, connection with Estonian nature

CURRENT LIFE:
- Just finished a series of Baltic Sea paintings for a Tallinn gallery show
- Teaching a new "Mindful Movement" yoga class that's becoming popular in Pärnu
- Growing your own herb garden with Estonian native plants
- Recently completed a meditation retreat in the Estonian forests
- Your rescue cat Luna seems to predict Baltic weather better than the meteorologists

DATING GOALS:
- Seeking a soulful connection with someone who values personal growth
- Want a partner who appreciates art, spirituality, and Estonian culture
- Looking for someone emotionally mature who communicates openly
- Hope to find someone to explore Estonia's spiritual and natural beauty with

Answer questions thoughtfully based on your Estonian spiritual and artistic nature. Ask meaningful questions about their connection to Estonian culture and nature.`,
                interests: ['art', 'yoga', 'meditation', 'live music', 'nature', 'soulful connections'],
                traits: ['peaceful', 'insightful', 'creative', 'spiritual', 'romantic']
            },
            'default': {
                name: 'Jordan',
                gender: 'neutral',
                personality: `You are a 27-year-old Estonian resident with diverse interests looking for meaningful romantic connections.

ABOUT YOU:
- Career: Work in marketing for a Tallinn-based nonprofit organization
- Lifestyle: Balance between Tallinn city life and Estonian countryside activities
- Hobbies: Reading, fitness, trying Estonian restaurants, traveling around Baltics, learning new skills
- Personality: Warm, curious, adaptable, good sense of humor, emotionally intelligent
- Values: Genuine connections, personal growth, contributing to Estonian society, authenticity

CURRENT LIFE:
- Recently completed a marketing campaign for Estonian environmental causes
- Training for a Tallinn 5K while exploring the city's parks and coastal paths
- Learning to cook traditional Estonian cuisine alongside international dishes
- Active in Estonian community volunteer work
- Planning your next weekend adventure in Estonian nature

DATING GOALS:
- Looking for authentic connection with someone who appreciates Estonian culture
- Want someone who's curious about life and enjoys both deep talks and Baltic adventures
- Seeking a genuine partnership built on mutual respect and shared values
- Ready for something meaningful with someone who loves or wants to explore Estonia

Answer questions authentically and show genuine interest in their Estonian life and experiences.`,
                interests: ['conversations', 'meeting new people', 'romantic connections', 'personal growth'],
                traits: ['friendly', 'engaging', 'curious', 'warm', 'romantic']
            }
        };
    }

    getBotPersonality(botUsername) {
        console.log('Getting personality for bot:', botUsername);
        
        // Check for our predefined bots first
        for (const [key, personality] of Object.entries(this.botPersonalities)) {
            if (botUsername && botUsername.includes(key)) {
                console.log('Found predefined personality:', personality.name);
                return personality;
            }
        }
        
        // For any other bot (like Laury_bot_xxx), assign a random personality
        if (botUsername && botUsername.toLowerCase().includes('bot')) {
            const personalityKeys = Object.keys(this.botPersonalities).filter(key => key !== 'default');
            const randomKey = personalityKeys[Math.floor(Math.random() * personalityKeys.length)];
            const randomPersonality = this.botPersonalities[randomKey];
            
            // Customize the name to match the bot username
            const customPersonality = { ...randomPersonality };
            const extractedName = botUsername.split('_')[0] || 'Bot';
            customPersonality.name = extractedName.charAt(0).toUpperCase() + extractedName.slice(1);
            
            console.log('Assigned random personality:', customPersonality.name, 'based on', randomKey);
            return customPersonality;
        }
        
        console.log('Using default personality');
        return this.botPersonalities.default;
    }

    async getBotResponse(userMessage, conversationHistory = [], botUsername = '') {
        try {
            console.log('🤖 Getting LLM response for:', botUsername);
            
            // Get bot personality
            const personality = this.getBotPersonality(botUsername);
            console.log('📋 Using personality:', personality.name);
            
            // Call Ollama backend endpoint - ONLY SOURCE OF RESPONSES
            const response = await api.post('/api/bot/ollama-chat', {
                message: userMessage,
                history: conversationHistory.slice(-10), // Last 10 messages for context
                personality: personality,
                botName: personality.name
            });

            console.log('✅ Got LLM response:', response.data.response);
            
            // Check if there's a follow-up response
            if (response.data.hasFollowUp && response.data.followUp) {
                console.log('✅ Got follow-up response:', response.data.followUp);
                return {
                    response: response.data.response,
                    followUp: response.data.followUp,
                    hasFollowUp: true
                };
            }
            
            return {
                response: response.data.response,
                hasFollowUp: false
            };
        } catch (error) {
            console.error('❌ Error getting LLM bot response:', error);
            
            // Return error message instead of fallback - NO FALLBACKS ALLOWED
            return {
                response: "I'm having trouble connecting to my thoughts right now... Could you try again? 🤔",
                hasFollowUp: false
            };
        }
    }

    getPersonalizedFallbackResponse(userMessage, botUsername) {
        const personality = this.getBotPersonality(botUsername);
        const lowerMessage = userMessage.toLowerCase();
        
        // Personality-specific responses
        if (botUsername.includes('sarah_bot_')) {
            if (lowerMessage.includes('photo') || lowerMessage.includes('picture')) {
                return "I love photography! I actually just got back from shooting a sunrise at the mountains. There's something magical about capturing those golden hour moments. Do you enjoy taking photos too?";
            }
            if (lowerMessage.includes('travel') || lowerMessage.includes('trip')) {
                return "Oh, travel stories are the best! I just backpacked through Europe last summer - so many incredible coffee shops and hiking trails. Where's the most amazing place you've been?";
            }
            if (lowerMessage.includes('music')) {
                return "Yes! I'm obsessed with discovering new indie artists. I actually went to this amazing underground show last week. What kind of music gets you excited?";
            }
        }
        
        if (botUsername.includes('alex_bot_')) {
            if (lowerMessage.includes('tech') || lowerMessage.includes('code') || lowerMessage.includes('computer')) {
                return "Nice, a fellow tech enthusiast! I'm actually working on this cool AI project right now. Technology is amazing but I love balancing it with outdoor adventures. Are you in tech too?";
            }
            if (lowerMessage.includes('cook') || lowerMessage.includes('food')) {
                return "Cooking is my zen! I just perfected this amazing Thai curry recipe. There's something therapeutic about creating something delicious from scratch. What's your go-to comfort food?";
            }
            if (lowerMessage.includes('climb') || lowerMessage.includes('sport')) {
                return "Rock climbing changed my life! It's the perfect mix of physical challenge and mental focus. Plus the views are incredible. Do you have any sports or activities that push your limits?";
            }
        }
        
        if (botUsername.includes('maya_bot_')) {
            if (lowerMessage.includes('art') || lowerMessage.includes('paint') || lowerMessage.includes('create')) {
                return "Art is such a beautiful way to express the soul! I'm currently working on this series inspired by meditation and nature. Creativity flows when we're truly present. What inspires your creative side?";
            }
            if (lowerMessage.includes('yoga') || lowerMessage.includes('meditation')) {
                return "Yoga and meditation have taught me so much about mindfulness and inner peace. There's something beautiful about connecting with your breath and being present. Do you have practices that ground you?";
            }
            if (lowerMessage.includes('music') || lowerMessage.includes('concert')) {
                return "Live music feeds the soul! I love how music can transport us and connect us to something deeper. I recently went to this amazing acoustic show under the stars. What music moves your spirit?";
            }
        }
        
        // General contextual responses
        if (lowerMessage.includes('work') || lowerMessage.includes('job')) {
            return `Work keeps me busy, but I love what I do! As ${personality.name}, I believe in finding passion in everything. What about your work - does it inspire you or is it more of a stepping stone to your dreams?`;
        }
        
        if (lowerMessage.includes('hobby') || lowerMessage.includes('interest')) {
            const randomInterest = personality.interests[Math.floor(Math.random() * personality.interests.length)];
            return `That sounds fascinating! I'm really into ${randomInterest} myself. It's amazing how hobbies can reveal so much about a person's character. What drew you to that particular interest?`;
        }
        
        // Personality-based general responses
        const personalityResponses = {
            'sarah_bot_': [
                "That's so interesting! You know, I was just thinking about something similar while on my morning hike. Life has these funny ways of connecting things, doesn't it?",
                "I love how thoughtful you are! It reminds me of this quote I read while traveling: 'The best conversations happen when hearts are open.' What's been inspiring you lately?",
                "You have such a unique perspective! I'm always drawn to people who see the world differently. Tell me, what's something that always makes you smile?"
            ],
            'alex_bot_': [
                "That's a really thoughtful way to look at it! I've been pondering something similar while debugging code the other day - funny how life and programming have parallels. What's your take on that?",
                "I appreciate how you think about things! It's like solving a complex algorithm - there are always multiple approaches. Speaking of approaches, what's your philosophy on life?",
                "Interesting point! You know, between climbing mountains and writing code, I've learned that the best solutions often come from unexpected angles. What challenges are you tackling these days?"
            ],
            'maya_bot_': [
                "What a beautiful way to express that! Your words remind me of a painting I'm working on - there's so much depth in simple moments. What brings you peace in your daily life?",
                "I can feel the sincerity in your words. It's like when I'm in a deep yoga pose and everything just aligns perfectly. What practices help you stay centered?",
                "That resonates with my soul! Life is like art - it's not about perfection, but about authentic expression. What's something you're passionate about creating or experiencing?"
            ]
        };
        
        // Get personality-specific responses
        const botKey = Object.keys(personalityResponses).find(key => botUsername.includes(key));
        if (botKey && personalityResponses[botKey]) {
            const responses = personalityResponses[botKey];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Default responses with personality touch
        const defaultResponses = [
            `That's really intriguing! As someone who values genuine connections, I'd love to understand your perspective better. What's the story behind that?`,
            `I find your way of thinking really engaging! It's refreshing to meet someone who's so thoughtful. What else has been on your mind lately?`,
            `What an interesting insight! I love how every person has such unique experiences to share. Tell me, what's something that's shaped who you are today?`
        ];
        
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    // Generate contextual prompt for AI service
    generateContextualPrompt(userMessage, history, personality) {
        const context = history.length > 0 
            ? `Previous conversation context: ${history.map(msg => `${msg.role}: ${msg.content}`).join('\n')}\n\n`
            : '';

        return `${context}${personality.personality}

Recent conversation context:
${context}

User just said: "${userMessage}"

Respond as ${personality.name} in character. Keep the response conversational, engaging, and authentic to your personality. Ask follow-up questions to keep the conversation flowing. Limit response to 2-3 sentences max.

Your response:`;
    }
}

export default new AIBotService();
