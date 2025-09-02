package com.pandad.match_me;

import java.util.Arrays;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@EnableMethodSecurity
@EnableScheduling
@SpringBootApplication
public class MatchMeApplication {

	public static void main(String[] args) {
		SpringApplication app = new SpringApplication(MatchMeApplication.class);

        boolean devMode = Arrays.asList(args).contains("-d");

        if (devMode) {
            System.out.println("Running in DEVELOPER mode");
            System.setProperty("spring.profiles.active", "dev");
        } else {
            System.out.println("Running in PRODUCTION mode");
            System.setProperty("spring.profiles.active", "prod");
        }

        app.run(args);
	}

}
