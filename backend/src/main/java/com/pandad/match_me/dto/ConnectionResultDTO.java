package com.pandad.match_me.dto;

public class ConnectionResultDTO {
    private boolean success;
    private String message;
    private boolean autoAccepted;
    private boolean isBot;

    public ConnectionResultDTO() {}

    public ConnectionResultDTO(boolean success, String message, boolean autoAccepted, boolean isBot) {
        this.success = success;
        this.message = message;
        this.autoAccepted = autoAccepted;
        this.isBot = isBot;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public boolean isAutoAccepted() {
        return autoAccepted;
    }

    public void setAutoAccepted(boolean autoAccepted) {
        this.autoAccepted = autoAccepted;
    }

    public boolean isBot() {
        return isBot;
    }

    public void setBot(boolean bot) {
        isBot = bot;
    }
}
