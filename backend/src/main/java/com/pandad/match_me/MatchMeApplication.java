package com.pandad.match_me;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@EnableMethodSecurity
@EnableScheduling
@SpringBootApplication
public class MatchMeApplication {

	public static void main(String[] args) {
		SpringApplication.run(MatchMeApplication.class, args);
	}

}
