package com.pandad.match_me.config;

import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.Role;
import com.pandad.match_me.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminSeederConfig {

    @Bean
    public CommandLineRunner seedAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Create admin user if not exists
            if (!userRepository.existsByRole(Role.ADMIN)) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@gmail.com");
                admin.setPassword(passwordEncoder.encode("admin"));
                admin.setProfilePictureUrl("http://localhost:8081/uploads/standard.png");
                admin.setAboutMe("I am the admin.");
                admin.setRole(Role.ADMIN);

                userRepository.save(admin);
                System.out.println("✅ Admin user created with email: admin@example.com and password: admin");
            }
            
            // Create bot users if they don't exist
            createBotUserIfNotExists("sarah_bot_", "sarah.bot@match-me.com", 
                "Hi! I'm Sarah, a 26-year-old photographer who loves adventures and coffee! Looking for genuine romantic connections. ☕📸💕", 
                userRepository, passwordEncoder);
            
            createBotUserIfNotExists("alex_bot_", "alex.bot@match-me.com", 
                "Hey! I'm Alex, a 28-year-old software engineer who loves coding and rock climbing! Seeking meaningful relationships. 💻🧗❤️", 
                userRepository, passwordEncoder);
            
            createBotUserIfNotExists("maya_bot_", "maya.bot@match-me.com", 
                "Namaste! I'm Maya, a 25-year-old artist and yoga instructor who loves creativity and mindfulness! Looking for soulful connections. 🎨🧘💖", 
                userRepository, passwordEncoder);
        };
    }
    
    private void createBotUserIfNotExists(String username, String email, String aboutMe, 
                                         UserRepository userRepository, PasswordEncoder passwordEncoder) {
        if (!userRepository.existsByUsername(username)) {
            User bot = new User();
            bot.setUsername(username);
            bot.setEmail(email);
            bot.setPassword(passwordEncoder.encode("botpassword123")); // Bots won't actually login
            bot.setProfilePictureUrl("http://localhost:8081/uploads/standard.png");
            bot.setAboutMe(aboutMe);
            bot.setRole(Role.USER); // Bots are regular users from a role perspective
            
            userRepository.save(bot);
            System.out.println("✅ Bot user created: " + username + " (ID: " + bot.getId() + ")");
        }
    }
}