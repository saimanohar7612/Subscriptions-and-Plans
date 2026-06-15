package com.example.subscriptions.dto;

import com.example.subscriptions.entity.BillingCycle;
import com.example.subscriptions.entity.SubscriptionStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class Dto {
    public record RegisterRequest(@NotBlank String name, @Email String email, @NotBlank String password) {}
    public record LoginRequest(@Email String email, @NotBlank String password) {}
    public record UserResponse(Long id, String name, String email) {}
    public record AuthResponse(String accessToken, UserResponse user) {}
    public record PlanResponse(Long id, String name, BigDecimal price, BillingCycle billingCycle,
                               String shortDescription, String longDescription,
                               List<String> features, List<String> tags) {}
    public record PlanChoice(@NotNull Long planId) {}
    public record SubscriptionResponse(Long id, UserResponse user, PlanResponse plan,
                                       SubscriptionStatus status, LocalDate startDate, LocalDate renewalDate) {}
}
