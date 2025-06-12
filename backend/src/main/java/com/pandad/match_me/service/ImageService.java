package com.pandad.match_me.service;

import com.pandad.match_me.dto.ImageUploadResponse;
import com.pandad.match_me.entity.User;
import com.pandad.match_me.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ImageService {
    
    private final UserRepository userRepository;
    
    @Value("${app.upload.dir:${user.home}/match-me/uploads}")
    private String uploadDir;
    
    @Autowired
    public ImageService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    
    public ImageUploadResponse uploadImage(Long userId, MultipartFile image) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Create directory if it doesn't exist
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }
        
        // Generate unique filename
        String originalFilename = image.getOriginalFilename();
        String extension = originalFilename != null ? 
            originalFilename.substring(originalFilename.lastIndexOf(".")) : ".jpg";
        String filename = UUID.randomUUID() + extension;
        
        // Save the file
        Path filePath = Paths.get(uploadDir, filename);
        Files.write(filePath, image.getBytes());
        
        // Generate URL
        String imageUrl = "/images/" + filename;
        
        // Update user's pictures
        List<String> pictures = user.getPictures();
        if (pictures == null) {
            pictures = new ArrayList<>();
        }
        pictures.add(imageUrl);
        user.setPictures(pictures);
        userRepository.save(user);
        
        return new ImageUploadResponse(imageUrl);
    }
    
    public void deleteImage(Long userId, String imageUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Remove from user's pictures
        List<String> pictures = user.getPictures();
        if (pictures != null) {
            pictures.remove(imageUrl);
            user.setPictures(pictures);
            userRepository.save(user);
        }
        
        // Delete the file if it's a local file
        if (imageUrl.startsWith("/images/")) {
            String filename = imageUrl.substring(imageUrl.lastIndexOf("/") + 1);
            Path filePath = Paths.get(uploadDir, filename);
            try {
                Files.deleteIfExists(filePath);
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete image", e);
            }
        }
    }
}
