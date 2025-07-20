package com.pandad.match_me.config;

import com.pandad.match_me.services.UserStatusService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class BotStatusInitializer implements ApplicationRunner {

    @Autowired
    private UserStatusService userStatusService;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        try {
            // Ensure all bots are online when the application starts
            userStatusService.ensureAllBotsOnline();
            System.out.println("✅ Bot status initialization completed successfully.");
        } catch (Exception e) {
            System.err.println("❌ Error during bot status initialization: " + e.getMessage());
            e.printStackTrace();
            // Don't throw the exception to prevent app startup failure
        }
    }
}
