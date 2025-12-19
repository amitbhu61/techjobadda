package com.jobportal.controller;

import com.jobportal.model.User;
import com.jobportal.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> body) {
        return authService.registerUser(body);
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> body) {
        return authService.loginUser(body);
    }
    // Endpoint to get user profile
    @GetMapping("/user")
    public ResponseEntity<User> getUser(@RequestParam String username) {
        return authService.getUserProfile(username);
    }
    // Endpoint to logout user
    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser() {
        return authService.logoutUser();
    }
    // Additional endpoints can be added as needed
}