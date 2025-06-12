package com.pandad.match_me.security;

import com.pandad.match_me.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {        String path = request.getRequestURI();
        String method = request.getMethod();
          // Skip JWT check for public endpoints and preflight requests
        if (method.equals("OPTIONS")) {
            System.out.println("Skipping JWT check for OPTIONS preflight request: " + path);
            response.setStatus(HttpServletResponse.SC_OK);
            filterChain.doFilter(request, response);
            return;
        }
        
        if (path.equals("/api/auth/login") ||
            path.equals("/api/auth/register") ||
            (method.equals("GET") && path.startsWith("/api/profile/")) ||
            (method.equals("GET") && path.startsWith("/api/users/")) ||
            (method.equals("GET") && path.equals("/api/recommendations")) ||
            path.startsWith("/images/")) {
            
            System.out.println("Skipping JWT check for public path: " + path + ", method: " + method);
            filterChain.doFilter(request, response);
            return;
        }final String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("Missing or invalid Authorization header for path: " + path);
            filterChain.doFilter(request, response);
            return;
        }

        final String token = authHeader.substring(7); // Remove "Bearer " prefix

        try {
            if (jwtService.validateToken(token)) {
                Long userId = jwtService.extractUserId(token);

                if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userId, null, new ArrayList<>());
                    
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    System.out.println("Successfully authenticated user ID: " + userId + " for path: " + path);
                }
            } else {
                System.out.println("Invalid JWT token for path: " + path);
            }
        } catch (Exception e) {
            System.out.println("Error processing JWT token: " + e.getMessage());
        }

        filterChain.doFilter(request, response);
    }
}
