package com.pandad.match_me.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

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

        User user = new User(userDTO.getEmail().toLowerCase(), userDTO.getUsername(), hashedPassword, "standard.jpg", "");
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

    //ONLY FOR TESTING RN
    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users;
    }
}
