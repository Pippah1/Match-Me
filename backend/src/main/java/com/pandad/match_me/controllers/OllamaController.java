package com.pandad.match_me.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pandad.match_me.services.EmbeddedOllamaService;

@RestController
@RequestMapping("/api/bot")
public class OllamaController {

    @Autowired
    private EmbeddedOllamaService ollamaService;

    @PostMapping("/ollama-chat")
    public ResponseEntity<?> chatWithOllama(@RequestBody Map<String, Object> request) {
        try {
            String userMessage = (String) request.get("message");
            @SuppressWarnings("unchecked")
            List<Map<String, String>> history = (List<Map<String, String>>) request.get("history");
            @SuppressWarnings("unchecked")
            Map<String, Object> personality = (Map<String, Object>) request.get("personality");
            String botName = (String) request.get("botName");

            System.out.println("=== OLLAMA CHAT REQUEST ===");
            System.out.println("User message: " + userMessage);
            System.out.println("Bot name: " + botName);
            System.out.println("Personality: " + personality.get("name"));

            // Check if Ollama service is ready
            if (!ollamaService.isReady()) {
                System.out.println("⏳ Ollama service is still starting up...");
                return ResponseEntity.ok(Map.of("response", "I'm just waking up! Give me a moment to gather my thoughts... 😊"));
            }

            // Generate LLM response with retry logic
            String response = generateLLMResponse(userMessage, history, personality, botName);
            
            System.out.println("✅ Final LLM Response: " + response);
            return ResponseEntity.ok(Map.of("response", response, "hasFollowUp", false));
            
        } catch (Exception e) {
            System.err.println("=== ERROR IN OLLAMA CHAT ===");
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            
            // Return service unavailable message - NO FALLBACKS
            return ResponseEntity.ok(Map.of("response", "I'm having trouble thinking right now. Could you try again in a moment? 🤔"));
        }
    }

    private String generateLLMResponse(String userMessage, List<Map<String, String>> history, 
                                     Map<String, Object> personality, String botName) throws Exception {
        
        // Get basic info from personality
        String gender = (String) personality.get("gender");
        
        // Extract actual bot name from username (remove _bot_ suffix if present)
        String actualBotName = botName;
        if (botName.contains("_bot_")) {
            // Take everything before the first "_bot_"
            actualBotName = botName.substring(0, botName.indexOf("_bot_"));
            actualBotName = actualBotName.substring(0, 1).toUpperCase() + actualBotName.substring(1).toLowerCase();
        }
        
        System.out.println("🤖 Bot Name Debug - Original: " + botName + " -> Extracted: " + actualBotName);
        
        // Try up to 3 times to get a good response
        for (int attempt = 1; attempt <= 3; attempt++) {
            System.out.println("🎯 Attempt " + attempt + " for " + actualBotName);
            
            String prompt = buildConversationalPrompt(userMessage, history, actualBotName, gender, attempt);
            String response = ollamaService.generateConversationalResponse(prompt, attempt);
            
            if (response != null && !response.isEmpty()) {
                return response;
            }
            
            System.out.println("⚠️ Attempt " + attempt + " failed, trying different approach...");
        }
        
        // Final fallback
        return "What do you think about that? I'm curious to hear your thoughts! 😊";
    }
    
    private String buildConversationalPrompt(String userMessage, List<Map<String, String>> history, 
                                           String botName, String gender, int attempt) {
        StringBuilder prompt = new StringBuilder();
        
        // Much simpler, more natural prompts
        if (attempt == 1) {
            prompt.append("You are ").append(botName).append(" chatting on a dating app. ");
            prompt.append("Be friendly and natural. ");
        } else if (attempt == 2) {
            prompt.append("Chat as ").append(botName).append(". Keep it casual and real. ");
        } else {
            prompt.append("Respond as ").append(botName).append(" naturally. ");
        }
        
        // Add some recent context if available
        if (history != null && !history.isEmpty() && history.size() > 1) {
            prompt.append("Recently you talked about: ");
            Map<String, String> lastMsg = history.get(history.size() - 1);
            if ("user".equals(lastMsg.get("role"))) {
                prompt.append(lastMsg.get("content").substring(0, Math.min(50, lastMsg.get("content").length())));
            }
            prompt.append(". ");
        }
        
        // Current message - keep it simple
        prompt.append("They said: \"").append(userMessage).append("\" ");
        
        // Very simple instruction
        prompt.append("Reply naturally: ");
        
        return prompt.toString();
    }
}
