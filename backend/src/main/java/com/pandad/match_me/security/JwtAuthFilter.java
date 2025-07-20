package com.pandad.match_me.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import com.pandad.match_me.models.User;
import com.pandad.match_me.services.JwtService;
import com.pandad.match_me.services.UserService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserService userService;

    public JwtAuthFilter(JwtService jwtService, UserService userService) {
        this.jwtService = jwtService;
        this.userService = userService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
    FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        String requestPath = request.getRequestURI();
        
        System.out.println("JWT Filter - Processing request: " + requestPath);
        System.out.println("JWT Filter - Authorization header: " + (authHeader != null ? authHeader.substring(0, Math.min(20, authHeader.length())) + "..." : "null"));
    
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("JWT Filter - No valid Bearer token found");
            filterChain.doFilter(request, response);
            return;
        }
    
        String token = authHeader.substring(7);
        System.out.println("JWT Filter - Extracted token: " + token.substring(0, Math.min(20, token.length())) + "...");
    
        if (jwtService.isTokenValid(token)) {
            String email = jwtService.extractEmail(token);
            String role = jwtService.extractRole(token);
            User user = userService.getUserByEmail(email);
            
            System.out.println("JWT Filter - Token valid. User: " + email + ", Role: " + role + ", UserId: " + (user != null ? user.getId() : "null"));
        
            List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));
        
            // Use User object as principal for backward compatibility, but also set the name correctly
            UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(user, null, authorities) {
                    @Override
                    public String getName() {
                        // Return email as name for Principal.getName() calls
                        return email;
                    }
                };
        
            authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authToken);
            System.out.println("JWT Filter - Authentication set successfully");
        } else {
            System.out.println("JWT Filter - Token is invalid or expired");
        }
    
        filterChain.doFilter(request, response);
    }
}