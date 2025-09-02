package com.pandad.match_me.services;

import java.io.File;
import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.pandad.match_me.dto.requests.ProfileRequestDTO;
import com.pandad.match_me.dto.responses.ProfileResponseDTO;
import com.pandad.match_me.exceptions.NoUserFoundException;
import com.pandad.match_me.models.Profile;
import com.pandad.match_me.repositories.ProfileRepository;

@Service
public class ProfileService {
    @Autowired
    private ProfileRepository profileRepository;

    public String uploadProfilePicture(Long userId, MultipartFile file) throws IOException {
        Profile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image files allowed");
        }

        String filename = UUID.randomUUID() + "-" + file.getOriginalFilename();
        Path filepath = Paths.get("uploads", filename);
        Files.createDirectories(filepath.getParent());
        Files.write(filepath, file.getBytes());

        String fileUrl = "http://localhost:8081/uploads/" + filename;
        profile.setProfilePictureUrl(fileUrl);
        profileRepository.save(profile);

        return fileUrl;
    }

    public boolean createAboutMe(Long userId, ProfileRequestDTO profileDTO) {
        Profile profile = profileRepository.findByUserId(userId)
        .orElseThrow(() -> new NoUserFoundException("Profile not found"));

        profile.setAboutMe(profileDTO.getAboutMe());

        profileRepository.save(profile);
        return true;
    }

    public ProfileResponseDTO getProfileByUserId(Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Profile not found"));

        return new ProfileResponseDTO(profile.getAboutMe());
    }

    public void deleteProfilePicture(Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
            .orElseThrow(() -> new NoUserFoundException("Profile not found"));

        String profilePicUrl = profile.getProfilePictureUrl();
        
        String fileName = Paths.get(URI.create(profilePicUrl).getPath()).getFileName().toString();

        if (!fileName.equals("standard.png")) {
            File file = new File("uploads/" + fileName);

            if (file.exists()) {
                if (!file.delete()) {
                    throw new RuntimeException("Failed to delete file from storage");
                }
            }
        }

        profile.setProfilePictureUrl("http://localhost:8081/uploads/standard.png");
        profileRepository.save(profile);
    }
}