package com.pandad.match_me.config;

import com.pandad.match_me.models.Profile;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.Role;
import com.pandad.match_me.repositories.ProfileRepository;
import com.pandad.match_me.repositories.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminSeederConfig {

    @Bean
    public CommandLineRunner seedAdmin(UserRepository userRepository, ProfileRepository profileRepository,PasswordEncoder passwordEncoder) {
        return args -> {

            if (!userRepository.existsByRole(Role.ADMIN)) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@gmail.com");
                admin.setPassword(passwordEncoder.encode("admin"));
                admin.setRole(Role.ADMIN);
                
                admin = userRepository.save(admin);

                Profile adminProfile = new Profile("I am the admin", 
                                                   "http://localhost:8081/uploads/standard.png");
                adminProfile.setUser(admin);

                profileRepository.save(adminProfile);

                System.out.println("✅ Admin user created with email: admin@gmail.com and password: admin");
            }
        };
    }
}