package com.cybershield.ai.controller;

import com.cybershield.ai.model.AppUser;
import com.cybershield.ai.service.AuthService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    public AuthController(AuthService authService) { this.authService = authService; }

    @PostMapping("/register")
    public Map<String, String> register(@RequestBody AppUser user) {
        AppUser savedUser = authService.register(user);
        return Map.of(
                "message", "Registration successful",
                "username", savedUser.getUsername(),
                "role", savedUser.getRole()
        );
    }

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> body) {
        String token = authService.login(body.get("username"), body.get("password"));
        return Map.of("token", token, "message", "Login successful");
    }
}
