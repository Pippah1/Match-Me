package com.pandad.match_me.services;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.concurrent.CompletableFuture;

import org.springframework.stereotype.Service;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.annotation.PreDestroy;

@Service
public class EmbeddedOllamaService {

    private Process ollamaProcess;
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private boolean isOllamaReady = false;
    private final String OLLAMA_MODEL = "deepseek-r1:1.5b";

    @EventListener(ApplicationReadyEvent.class)
    public void startOllamaOnApplicationReady() {
        CompletableFuture.runAsync(() -> {
            try {
                System.out.println("🚀 Connecting to Ollama service...");
                // First try to connect to existing Ollama service
                if (isOllamaServiceRunning()) {
                    System.out.println("✅ Found running Ollama service!");
                    ensureModelIsAvailable();
                    isOllamaReady = true;
                    System.out.println("✅ Ollama service is ready!");
                } else {
                    System.err.println("❌ Ollama service not running. Please run setup_ollama.bat first.");
                    System.err.println("   Or manually install Ollama and run: ollama serve");
                }
            } catch (Exception e) {
                System.err.println("❌ Failed to connect to Ollama: " + e.getMessage());
                e.printStackTrace();
            }
        });
    }

    private boolean isOllamaServiceRunning() {
        try {
            // Try to connect to Ollama service
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://127.0.0.1:11434/api/version"))
                .timeout(Duration.ofSeconds(5))
                .GET()
                .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return response.statusCode() == 200;
        } catch (Exception e) {
            return false;
        }
    }

    private void startEmbeddedOllama() throws IOException, InterruptedException {
        // Create ollama directory in the project
        Path ollamaDir = Paths.get("ollama");
        if (!Files.exists(ollamaDir)) {
            Files.createDirectories(ollamaDir);
        }

        // Download Ollama binary if not exists
        Path ollama = ollamaDir.resolve("ollama.exe");
        if (!Files.exists(ollama)) {
            System.out.println("📥 Downloading Ollama binary...");
            downloadOllamaBinary(ollama);
        }

        // Start Ollama serve process
        ProcessBuilder pb = new ProcessBuilder(ollama.toString(), "serve");
        pb.environment().put("OLLAMA_HOST", "127.0.0.1:11434");
        pb.environment().put("OLLAMA_ORIGINS", "*");
        pb.directory(ollamaDir.toFile());
        pb.redirectErrorStream(true);

        ollamaProcess = pb.start();
        System.out.println("🔄 Ollama process started with PID: " + ollamaProcess.pid());

        // Log output in background
        CompletableFuture.runAsync(() -> {
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(ollamaProcess.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    System.out.println("Ollama: " + line);
                }
            } catch (IOException e) {
                System.err.println("Error reading Ollama output: " + e.getMessage());
            }
        });
    }

    private void downloadOllamaBinary(Path targetPath) throws IOException, InterruptedException {
        // For Windows x64
        String downloadUrl = "https://github.com/ollama/ollama/releases/latest/download/ollama-windows-amd64.exe";
        
        ProcessBuilder pb = new ProcessBuilder("powershell", "-Command",
            "Invoke-WebRequest -Uri '" + downloadUrl + "' -OutFile '" + targetPath.toString() + "'");
        Process process = pb.start();
        int exitCode = process.waitFor();
        
        if (exitCode == 0) {
            System.out.println("✅ Ollama binary downloaded successfully");
        } else {
            throw new IOException("Failed to download Ollama binary, exit code: " + exitCode);
        }
    }

    private void waitForOllamaToStart() throws InterruptedException {
        System.out.println("⏳ Waiting for Ollama to start...");
        for (int i = 0; i < 30; i++) { // Wait up to 30 seconds
            try {
                HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("http://localhost:11434/api/tags"))
                    .timeout(Duration.ofSeconds(2))
                    .GET()
                    .build();
                
                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                if (response.statusCode() == 200) {
                    System.out.println("✅ Ollama is responding!");
                    return;
                }
            } catch (Exception e) {
                // Ollama not ready yet, continue waiting
            }
            Thread.sleep(1000);
        }
        throw new RuntimeException("Ollama failed to start within 30 seconds");
    }

    private void ensureModelIsAvailable() throws IOException, InterruptedException {
        System.out.println("🔍 Checking if model " + OLLAMA_MODEL + " is available...");
        
        // Check if model exists
        try {
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:11434/api/tags"))
                .GET()
                .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            JsonNode tags = objectMapper.readTree(response.body());
            
            boolean modelExists = false;
            if (tags.has("models")) {
                for (JsonNode model : tags.get("models")) {
                    if (model.get("name").asText().contains("deepseek-r1")) {
                        modelExists = true;
                        break;
                    }
                }
            }
            
            if (!modelExists) {
                System.out.println("📥 Pulling " + OLLAMA_MODEL + " model...");
                pullModel();
            } else {
                System.out.println("✅ Model " + OLLAMA_MODEL + " is already available");
            }
        } catch (Exception e) {
            System.err.println("Error checking model availability: " + e.getMessage());
            throw e;
        }
    }

    private void pullModel() throws IOException, InterruptedException {
        String requestBody = "{\"name\":\"" + OLLAMA_MODEL + "\"}";
        
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:11434/api/pull"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(requestBody))
            .build();
        
        System.out.println("⏳ Pulling model, this may take several minutes...");
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        
        if (response.statusCode() == 200) {
            System.out.println("✅ Model " + OLLAMA_MODEL + " pulled successfully!");
        } else {
            throw new IOException("Failed to pull model: " + response.body());
        }
    }

    public boolean isReady() {
        return isOllamaReady;
    }

    public String generateResponse(String prompt) throws IOException, InterruptedException {
        return generateConversationalResponse(prompt, 1);
    }
    
    public String generateConversationalResponse(String prompt, int attempt) throws IOException, InterruptedException {
        if (!isOllamaReady) {
            throw new IllegalStateException("Ollama service is not ready yet");
        }

        // More generous parameters to allow better responses
        double temperature = 0.7; // Fixed temperature
        int maxTokens = 80; // Increased token limit
        
        String requestBody = String.format(
            "{\"model\":\"%s\",\"prompt\":\"%s\",\"stream\":false,\"options\":{\"temperature\":%f,\"top_p\":0.9,\"max_tokens\":%d}}",
            OLLAMA_MODEL, prompt.replace("\"", "\\\"").replace("\n", "\\n"), temperature, maxTokens
        );

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:11434/api/generate"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(requestBody))
            .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        
        if (response.statusCode() == 200) {
            JsonNode responseNode = objectMapper.readTree(response.body());
            String rawResponse = responseNode.get("response").asText().trim();
            
            String cleanedResponse = extractFinalAnswer(rawResponse);
            
            // If extraction failed and we have attempts left, return null to signal retry
            if (cleanedResponse == null && attempt < 3) {
                System.out.println("🔄 Response rejected, will retry with attempt " + (attempt + 1));
                return null;
            }
            
            // Final fallback if all attempts failed
            if (cleanedResponse == null) {
                System.out.println("⚠️ All attempts failed, using basic response");
                return "I'd love to hear more about that!";
            }
            
            return cleanedResponse;
        } else {
            throw new IOException("Ollama request failed: " + response.body());
        }
    }
    
    private String extractFinalAnswer(String rawResponse) {
        System.out.println("🔍 Raw LLM Response: " + rawResponse);
        
        String cleanedResponse = rawResponse;
        
        // Step 1: Remove thinking tags
        cleanedResponse = cleanedResponse.replaceAll("(?s)<think>.*?</think>", "").trim();
        
        // Step 2: MUCH MORE LENIENT filtering - only reject truly bad responses
        if (cleanedResponse.toLowerCase().contains("i'm maya kask") ||
            cleanedResponse.toLowerCase().contains("artist and yoga instructor")) {
            
            System.out.println("🚫 Response rejected - wrong identity");
            return null; // Signal retry needed
        }
        
        // Only reject if REALLY too long (over 300 chars)
        if (cleanedResponse.length() > 300) {
            System.out.println("🚫 Response rejected - way too long (" + cleanedResponse.length() + " chars)");
            return null;
        }
        
        // Step 3: Clean up formatting
        cleanedResponse = cleanedResponse.replaceAll("\\*\\*(.*?)\\*\\*", "$1");
        cleanedResponse = cleanedResponse.replaceAll("\\*(.*?)\\*", "$1");
        cleanedResponse = cleanedResponse.trim();
        
        // Step 4: Remove obvious prefixes only
        cleanedResponse = cleanedResponse.replaceAll("^(Response:|Answer:|Michele:|Maya:|Alex:|Sarah:|Jordan:)\\s*", "");
        cleanedResponse = cleanedResponse.trim();
        
        // Step 5: Much more lenient acceptance - accept almost everything
        if (cleanedResponse.isEmpty()) {
            System.out.println("🚫 Response empty after cleaning");
            return null;
        }
        
        System.out.println("✅ Accepted Response: " + cleanedResponse);
        return cleanedResponse;
    }
    
    @PreDestroy
    public void stopOllama() {
        if (ollamaProcess != null && ollamaProcess.isAlive()) {
            System.out.println("🛑 Stopping Ollama process...");
            ollamaProcess.destroyForcibly();
            try {
                ollamaProcess.waitFor();
                System.out.println("✅ Ollama process stopped");
            } catch (InterruptedException e) {
                System.err.println("Error stopping Ollama process: " + e.getMessage());
            }
        }
    }
}
