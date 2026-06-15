package com.example.subscriptions.controller;

import com.example.subscriptions.dto.Dto.PlanChoice;
import com.example.subscriptions.dto.Dto.SubscriptionResponse;
import com.example.subscriptions.dto.Mapper;
import com.example.subscriptions.entity.User;
import com.example.subscriptions.service.SubscriptionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/subscriptions")
public class SubscriptionController {
    private final SubscriptionService service;

    public SubscriptionController(SubscriptionService service) {
        this.service = service;
    }

    @PostMapping
    public SubscriptionResponse subscribe(@Valid @RequestBody PlanChoice request, Authentication authentication) {
        return Mapper.toSubscription(service.subscribe(currentUserId(authentication), request.planId()));
    }

    @PutMapping("/change")
    public SubscriptionResponse change(@Valid @RequestBody PlanChoice request, Authentication authentication) {
        return Mapper.toSubscription(service.changePlan(currentUserId(authentication), request.planId()));
    }

    @PutMapping("/cancel")
    public SubscriptionResponse cancel(Authentication authentication) {
        return Mapper.toSubscription(service.cancel(currentUserId(authentication)));
    }

    @GetMapping
    public List<SubscriptionResponse> forCurrentUser(Authentication authentication) {
        return service.forUser(currentUserId(authentication)).stream().map(Mapper::toSubscription).toList();
    }

    private Long currentUserId(Authentication authentication) {
        return ((User) authentication.getPrincipal()).getId();
    }
}
