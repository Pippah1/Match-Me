package com.pandad.match_me.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Configuration
public class OllamaConfig {

    @Bean
    @ConfigurationProperties(prefix = "ollama")
    public OllamaProperties ollamaProperties() {
        return new OllamaProperties();
    }

    public static class OllamaProperties {
        private String model = "deepseek-r1:1.5b";
        private String host = "127.0.0.1";
        private int port = 11434;
        private int startupTimeoutSeconds = 120;
        private boolean autoDownload = true;

        // Getters and setters
        public String getModel() {
            return model;
        }

        public void setModel(String model) {
            this.model = model;
        }

        public String getHost() {
            return host;
        }

        public void setHost(String host) {
            this.host = host;
        }

        public int getPort() {
            return port;
        }

        public void setPort(int port) {
            this.port = port;
        }

        public int getStartupTimeoutSeconds() {
            return startupTimeoutSeconds;
        }

        public void setStartupTimeoutSeconds(int startupTimeoutSeconds) {
            this.startupTimeoutSeconds = startupTimeoutSeconds;
        }

        public boolean isAutoDownload() {
            return autoDownload;
        }

        public void setAutoDownload(boolean autoDownload) {
            this.autoDownload = autoDownload;
        }
    }
}
