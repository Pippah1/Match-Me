package com.pandad.match_me.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/bot")
public class AIBotController {

    @Value("${openai.api.key:}")
    private String openaiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostMapping("/chat")
    public ResponseEntity<?> chatWithBot(@RequestBody Map<String, Object> request) {
        try {
            String userMessage = (String) request.get("message");
            @SuppressWarnings("unchecked")
            List<Map<String, String>> history = (List<Map<String, String>>) request.get("history");
            @SuppressWarnings("unchecked")
            Map<String, Object> personality = (Map<String, Object>) request.get("personality");
            String botName = (String) request.get("botName");

            System.out.println("AI Bot Chat - User message: " + userMessage);
            System.out.println("AI Bot Chat - Bot name: " + botName);

            // If OpenAI API key is not configured, return personality-based fallback response
            if (openaiApiKey == null || openaiApiKey.trim().isEmpty()) {
                return ResponseEntity.ok(Map.of("response", getPersonalityFallbackResponse(userMessage, personality, botName)));
            }

            // Call OpenAI with personality context
            String response = callOpenAIWithPersonality(userMessage, history, personality, botName);
            
            return ResponseEntity.ok(Map.of("response", response));
            
        } catch (Exception e) {
            System.err.println("Error in AI bot chat: " + e.getMessage());
            e.printStackTrace();
            // Return fallback response on any error
            String userMessage = (String) request.get("message");
            @SuppressWarnings("unchecked")
            Map<String, Object> personality = (Map<String, Object>) request.get("personality");
            String botName = (String) request.get("botName");
            return ResponseEntity.ok(Map.of("response", getPersonalityFallbackResponse(userMessage, personality, botName)));
        }
    }

    private String callOpenAIWithPersonality(String userMessage, List<Map<String, String>> history, Map<String, Object> personality, String botName) {
        try {
            String url = "https://api.openai.com/v1/chat/completions";
            
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + openaiApiKey);
            headers.set("Content-Type", "application/json");

            // Build personality-based context
            String personalityPrompt = (String) personality.get("personality");
            StringBuilder contextBuilder = new StringBuilder();
            contextBuilder.append(personalityPrompt);

            // Add conversation history for context
            if (history != null && !history.isEmpty()) {
                contextBuilder.append("\n\nRecent conversation:\n");
                for (Map<String, String> msg : history.subList(Math.max(0, history.size() - 6), history.size())) {
                    String role = msg.get("role");
                    String content = msg.get("content");
                    contextBuilder.append(role.equals("user") ? "Them" : "You").append(": ").append(content).append("\n");
                }
            }

            contextBuilder.append("\nThey just said: \"").append(userMessage).append("\"");
            contextBuilder.append("\n\nRespond as ").append(botName).append(" in character. Keep it conversational, engaging, and authentic. 2-3 sentences max.");

            String requestBody = String.format(
                "{\"model\":\"gpt-3.5-turbo\",\"messages\":[" +
                "{\"role\":\"system\",\"content\":\"%s\"}" +
                "],\"max_tokens\":150,\"temperature\":0.8,\"presence_penalty\":0.1}",
                contextBuilder.toString().replace("\"", "\\\"").replace("\n", "\\n")
            );

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

            JsonNode jsonNode = objectMapper.readTree(response.getBody());
            return jsonNode.get("choices").get(0).get("message").get("content").asText().trim();

        } catch (Exception e) {
            System.err.println("Error calling OpenAI API: " + e.getMessage());
            return getPersonalityFallbackResponse(userMessage, personality, botName);
        }
    }

    private String getPersonalityFallbackResponse(String userMessage, Map<String, Object> personality, String botName) {
        if (personality == null || botName == null) {
            return getFallbackResponse(userMessage);
        }

        String lowerMessage = userMessage.toLowerCase();
        @SuppressWarnings("unchecked")
        List<String> interests = (List<String>) personality.get("interests");
        
        // Personality-based responses
        if (botName.equals("Sarah")) {
            if (lowerMessage.contains("photo") || lowerMessage.contains("picture")) {
                return "I love photography! I actually just got back from shooting a sunrise at the mountains. There's something magical about capturing those golden hour moments. Do you enjoy taking photos too?";
            }
            if (lowerMessage.contains("travel") || lowerMessage.contains("trip")) {
                return "Oh, travel stories are the best! I just backpacked through Europe last summer - so many incredible coffee shops and hiking trails. Where's the most amazing place you've been?";
            }
            if (lowerMessage.contains("music")) {
                return "Yes! I'm obsessed with discovering new indie artists. I actually went to this amazing underground show last week. What kind of music gets you excited?";
            }
        } else if (botName.equals("Alex")) {
            if (lowerMessage.contains("tech") || lowerMessage.contains("code") || lowerMessage.contains("computer")) {
                return "Nice, a fellow tech enthusiast! I'm actually working on this cool AI project right now. Technology is amazing but I love balancing it with outdoor adventures. Are you in tech too?";
            }
            if (lowerMessage.contains("cook") || lowerMessage.contains("food")) {
                return "Cooking is my zen! I just perfected this amazing Thai curry recipe. There's something therapeutic about creating something delicious from scratch. What's your go-to comfort food?";
            }
            if (lowerMessage.contains("climb") || lowerMessage.contains("sport")) {
                return "Rock climbing changed my life! It's the perfect mix of physical challenge and mental focus. Plus the views are incredible. Do you have any sports or activities that push your limits?";
            }
        } else if (botName.equals("Maya")) {
            if (lowerMessage.contains("art") || lowerMessage.contains("paint") || lowerMessage.contains("create")) {
                return "Art is such a beautiful way to express the soul! I'm currently working on this series inspired by meditation and nature. Creativity flows when we're truly present. What inspires your creative side?";
            }
            if (lowerMessage.contains("yoga") || lowerMessage.contains("meditation")) {
                return "Yoga and meditation have taught me so much about mindfulness and inner peace. There's something beautiful about connecting with your breath and being present. Do you have practices that ground you?";
            }
            if (lowerMessage.contains("music") || lowerMessage.contains("concert")) {
                return "Live music feeds the soul! I love how music can transport us and connect us to something deeper. I recently went to this amazing acoustic show under the stars. What music moves your spirit?";
            }
        }

        // Generic personality-based responses
        if (interests != null && !interests.isEmpty()) {
            String randomInterest = interests.get((int) (Math.random() * interests.size()));
            if (lowerMessage.contains("hobby") || lowerMessage.contains("interest")) {
                return String.format("That sounds fascinating! I'm really into %s myself. It's amazing how hobbies can reveal so much about a person's character. What drew you to that particular interest?", randomInterest);
            }
        }

        // Default responses
        String[] responses = {
            "That's really intriguing! I'd love to understand your perspective better. What's the story behind that?",
            "I find your way of thinking really engaging! What else has been on your mind lately?",
            "What an interesting insight! Tell me, what's something that's shaped who you are today?"
        };

        return responses[(int) (Math.random() * responses.length)];
    }

    private String getFallbackResponse(String userMessage) {
        String[] responses = {
            "That's interesting! Tell me more about it.",
            "I see! How does that make you feel?",
            "That sounds exciting! What's your favorite part about that?",
            "I understand. Can you share more details?",
            "Wow, that's cool! I'd love to hear more.",
            "That's a great point! What made you think of that?",
            "Interesting perspective! I hadn't thought of it that way.",
            "Thanks for sharing! What else would you like to talk about?",
            "That's fascinating! How did you get into that?",
            "I appreciate you telling me this. What's been on your mind lately?"
        };

        // Simple keyword-based responses for better context
        String lowerMessage = userMessage.toLowerCase();
        
        if (lowerMessage.contains("hobby") || lowerMessage.contains("interest")) {
            return "That hobby sounds really interesting! How did you first get started with it?";
        }
        if (lowerMessage.contains("work") || lowerMessage.contains("job")) {
            return "Work can be quite the adventure! What do you enjoy most about what you do?";
        }
        if (lowerMessage.contains("music") || lowerMessage.contains("song")) {
            return "Music is such a great way to connect with people! What genre speaks to you the most?";
        }
        
        return responses[(int) (Math.random() * responses.length)];
    }
}
