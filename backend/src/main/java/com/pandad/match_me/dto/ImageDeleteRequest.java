package com.pandad.match_me.dto;

public class ImageDeleteRequest {
    private String imageUrl;
    
    public ImageDeleteRequest() {
    }
    
    public ImageDeleteRequest(String imageUrl) {
        this.imageUrl = imageUrl;
    }
    
    public String getImageUrl() {
        return imageUrl;
    }
    
    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
