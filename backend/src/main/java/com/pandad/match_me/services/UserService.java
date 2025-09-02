package com.pandad.match_me.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.pandad.match_me.dto.requests.UserRequestDTO;
import com.pandad.match_me.models.Profile;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.Role;
import com.pandad.match_me.repositories.ProfileRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ProfileRepository profileRepository;

    @Autowired
    private JwtService jwtService;

    public User createUser(UserRequestDTO userDTO) {
        String hashedPassword = passwordEncoder.encode(userDTO.getPassword());

        Role role = userDTO.getUsername().equalsIgnoreCase("admin") ? Role.ADMIN : Role.USER;

        User user = new User(userDTO.getEmail().toLowerCase(), userDTO.getUsername(), hashedPassword, role);
        user = userRepository.save(user);

        Profile profile = new Profile("", "http://localhost:8081/uploads/standard.png");
        profile.setUser(user);

        profileRepository.save(profile);

        return user;
    }

    @Autowired
    private UserStatusService userStatusService;

    public String loginAndGenerateToken(String email, String rawPassword) {
        User user = userRepository.findByEmail(email.toLowerCase());
        if (user != null && passwordEncoder.matches(rawPassword, user.getPassword())) {
            try {

                userStatusService.setUserOnline(user.getId());
            } catch (Exception e) {
                System.err.println("Warning: Failed to set user online status during login: " + e.getMessage());

            }

            return jwtService.generateToken(user.getEmail(), user.getRole().name());
        }

        throw new RuntimeException("Invalid credentials");
    }

    public void logout(Long userId) {
        try {

            userStatusService.setUserOffline(userId);
        } catch (Exception e) {
            System.err.println("Warning: Failed to set user offline status during logout: " + e.getMessage());

        }
    }

    public User getUserByEmail(String email) {
        User user = userRepository.findByEmail(email.toLowerCase());
        if (user != null) {
            return user;
        }

        throw new RuntimeException("No email found");
    }
}