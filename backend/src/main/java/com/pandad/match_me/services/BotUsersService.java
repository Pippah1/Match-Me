package com.pandad.match_me.services;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.github.javafaker.Faker;
import com.pandad.match_me.models.Bio;
import com.pandad.match_me.models.User;
import com.pandad.match_me.models.enums.County;
import com.pandad.match_me.models.enums.Gender;
import com.pandad.match_me.models.enums.Interests;
import com.pandad.match_me.models.enums.Languages;
import com.pandad.match_me.models.enums.Role;
import com.pandad.match_me.repositories.BioRepository;
import com.pandad.match_me.repositories.UserRepository;

@Service
public class BotUsersService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private BioRepository bioRepo;

    private final Faker faker = new Faker();

    List<String> aboutMeOptions = List.of(
        "Passionate about technology and always eager to learn new things.",
        "Coffee lover, avid reader, and software enthusiast.",
        "Enjoys hiking, photography, and exploring new places.",
        "Creative thinker who loves solving complex problems.",
        "Lifelong learner with a knack for coding and design.",
        "Music fanatic and amateur guitar player.",
        "Foodie who enjoys experimenting with new recipes.",
        "Always up for a challenge and excited about innovation.",
        "Traveler at heart and lover of diverse cultures.",
        "Dedicated professional committed to continuous growth."
    );

    public boolean createBotUsers(Integer count) {
        try {
            for (int i = 0; i < count; i++) {
                User bot = new User();
                
                // Generate unique username with timestamp to avoid duplicates
                String baseUsername = faker.name().firstName();
                String uniqueUsername = baseUsername + "_bot_" + System.currentTimeMillis() + "_" + new Random().nextInt(1000);
                bot.setUsername(uniqueUsername);
                
                // Generate unique email with timestamp
                String uniqueEmail = "bot_" + System.currentTimeMillis() + "_" + i + "@matchme.bot";
                bot.setEmail(uniqueEmail);
                
                bot.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
                Random random = new Random();
                String aboutMe = aboutMeOptions.get(random.nextInt(aboutMeOptions.size()));
                bot.setAboutMe(aboutMe);
                String avatarUrl = "https://robohash.org/" + bot.getUsername() + ".png";
                bot.setProfilePictureUrl(avatarUrl);
                bot.setRole(Role.BOT);
                // Set bots as online by default
                bot.setOnline(true);
                
                System.out.println("Creating bot user: " + uniqueUsername + " with email: " + uniqueEmail);
                userRepository.save(bot);
                System.out.println("Bot user saved successfully: " + bot.getId());

                Bio botBio = new Bio();
                botBio.setUser(bot);
                botBio.setGender(Gender.values()[faker.random().nextInt(Gender.values().length)]);
                botBio.setAge(faker.number().numberBetween(18, 150));

                Languages[] allLanguages = Languages.values();
                int numOfLanguages = faker.number().numberBetween(3, 5);

                Set<Languages> randomLanguages = new HashSet<>();
                while (randomLanguages.size() < numOfLanguages) {
                    int index = faker.random().nextInt(Languages.values().length);
                    randomLanguages.add(allLanguages[index]);
                }
                List<Languages> putLanguages = new ArrayList<>(randomLanguages);
                botBio.setLanguages(putLanguages);

                Interests[] allInterests = Interests.values();
                int numOfInterests = faker.number().numberBetween(3, 5);

                Set<Interests> randomInterests = new HashSet<>();
                while (randomInterests.size() < numOfInterests) {
                    int index = faker.random().nextInt(Interests.values().length);
                    randomInterests.add(allInterests[index]);
                }

                List<Interests> putInterests = new ArrayList<>(randomInterests);
                botBio.setInterests(putInterests);

                botBio.setCounty(County.values()[faker.random().nextInt(County.values().length)]);

                bioRepo.save(botBio);
            }

            return true;
        } catch (Exception e) {
            System.err.println("Error creating bot users: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}

//private Gender gender;
//private Integer age;
//private List<String> languages;
//private List<String> interests;
//private County county;