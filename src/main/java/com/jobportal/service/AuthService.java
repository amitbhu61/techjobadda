
// === SERVICES ===
package com.jobportal.service;

import com.jobportal.model.*;
import com.jobportal.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AuthService {
    @Autowired private UserRepository userRepository;
    @Autowired private RoleRepository roleRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    // @Autowired private JwtTokenProvider jwtTokenProvider; // If needed

    public ResponseEntity<?> registerUser(Map<String, String> body) {
        String username = body.get("username");
        String email = body.get("email");
        String password = passwordEncoder.encode(body.get("password"));
        
        // Check if user already exists
        if (userRepository.findByUsername(username).isPresent() || 
            userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Username or email already exists"
            ));
        }
        
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(password);
        
        // Assign USER role by default
        Role userRole = roleRepository.findByName("USER").orElseThrow();
        user.setRoles(Set.of(userRole));
        
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "User registered successfully"
        ));
    }

    public ResponseEntity<?> loginUser(Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        
        System.out.println("Login attempt for username: " + username);
        
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            System.out.println("User not found: " + username);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid username or password"
            ));
        }
        
        User user = userOpt.get();
        System.out.println("User found: " + user.getUsername() + ", roles: " + user.getRoles());
        
        if (!passwordEncoder.matches(password, user.getPassword())) {
            System.out.println("Password mismatch for user: " + username);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Invalid username or password"
            ));
        }
        
        // Return user data with roles (excluding password)
        Map<String, Object> userData = new HashMap<>();
        userData.put("id", user.getId());
        userData.put("username", user.getUsername());
        userData.put("email", user.getEmail());
        userData.put("roles", user.getRoles());
        
        System.out.println("Login successful for user: " + username + " with roles: " + user.getRoles());
        
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Login successful",
            "user", userData,
            "token", "jwt-token-placeholder" // Replace with actual JWT when implemented
        ));
    }
        // ...existing code...
        public ResponseEntity<User> getUserProfile(String username) {
            User user = userRepository.findByUsername(username).orElseThrow();
            return ResponseEntity.ok(user);
        }
    
        public ResponseEntity<?> logoutUser() {
            // Implement logout logic if needed (e.g., invalidate JWT)
            return ResponseEntity.ok("Logged out successfully");
        }
    // ...existing code...
}