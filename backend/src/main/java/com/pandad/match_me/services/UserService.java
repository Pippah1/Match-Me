package com.pandad.match_me.services;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.pandad.match_me.dto.ProfileDTO;
import com.pandad.match_me.dto.UserRequestDTO;
import com.pandad.match_me.models.User;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    public User createUser(UserRequestDTO userDTO) {
        String hashedPassword = passwordEncoder.encode(userDTO.getPassword());

        User user = new User(userDTO.getEmail().toLowerCase(), userDTO.getUsername(), hashedPassword, "standard.png", "");
        return userRepository.save(user);
    }

    public String loginAndGenerateToken(String email, String rawPassword) {
        User user = userRepository.findByEmail(email.toLowerCase());
        if (user != null && passwordEncoder.matches(rawPassword, user.getPassword())) {
            return jwtService.generateToken(user.getEmail());
        }

        throw new RuntimeException("Invalid credentials");
    }

    public User getUserByEmail(String email) {
        User user = userRepository.findByEmail(email.toLowerCase());
        if (user != null) {
            return user;
        }

        throw new RuntimeException("No email found");
    }

    public String uploadProfilePicture(Long userId, MultipartFile file) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!file.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Only image files allowed");
        }

        String filename = UUID.randomUUID() + "-" + file.getOriginalFilename();
        Path filepath = Paths.get("uploads", filename);
        Files.createDirectories(filepath.getParent());
        Files.write(filepath, file.getBytes());

        String fileUrl = "/uploads/" + filename;
        user.setProfilePictureUrl(fileUrl);
        userRepository.save(user);

        return fileUrl;
    }

    public boolean createAboutMe(Long userId, ProfileDTO profileDTO) {
        User user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));

        user.setAboutMe(profileDTO.getAboutMe());

        userRepository.save(user);
        return true;
    }

    public String getAboutMeByUserId(Long userId) {
        User user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getAboutMe();
    }

    //ONLY FOR TESTING RN
    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users;
    }
}
