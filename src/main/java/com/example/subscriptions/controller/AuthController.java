package com.example.subscriptions.controller;

import com.example.subscriptions.dto.Dto.AuthResponse;
import com.example.subscriptions.dto.Dto.LoginRequest;
import com.example.subscriptions.dto.Dto.RegisterRequest;
import com.example.subscriptions.dto.Dto.UserResponse;
import com.example.subscriptions.dto.Mapper;
import com.example.subscriptions.entity.User;
import com.example.subscriptions.security.JwtService;
import com.example.subscriptions.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        User user = userService.register(request);
        return new AuthResponse(jwtService.generateToken(user), Mapper.toUser(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        User user = userService.login(request);
        return new AuthResponse(jwtService.generateToken(user), Mapper.toUser(user));
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return Mapper.toUser((User) authentication.getPrincipal());
    }
}
