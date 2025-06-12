package com.pandad.match_me.config;

import com.pandad.match_me.service.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationListener;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.stereotype.Component;

/**
 * This class verifies that critical services are properly initialized
 * at application startup.
 */
@Component
public class StartupChecker implements ApplicationListener<ContextRefreshedEvent> {

    @Autowired
    private JwtService jwtService;
    
    @Override
    public void onApplicationEvent(ContextRefreshedEvent event) {
        System.out.println("Application context refreshed - checking critical services");
        
        if (jwtService == null) {
            System.err.println("WARNING: JwtService is null! Authentication will not work properly.");
        } else {
            System.out.println("JwtService properly initialized");
        }
    }
}
