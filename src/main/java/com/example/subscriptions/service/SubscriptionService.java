package com.example.subscriptions.service;

import com.example.subscriptions.entity.BillingCycle;
import com.example.subscriptions.entity.Plan;
import com.example.subscriptions.entity.Subscription;
import com.example.subscriptions.entity.SubscriptionStatus;
import com.example.subscriptions.entity.User;
import com.example.subscriptions.repository.PlanRepository;
import com.example.subscriptions.repository.SubscriptionRepository;
import com.example.subscriptions.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SubscriptionService {
    private final UserRepository users;
    private final PlanRepository plans;
    private final SubscriptionRepository subscriptions;

    public SubscriptionService(UserRepository users, PlanRepository plans,
                               SubscriptionRepository subscriptions) {
        this.users = users;
        this.plans = plans;
        this.subscriptions = subscriptions;
    }

    @Transactional
    public Subscription subscribe(Long userId, Long planId) {
        User user = users.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Plan plan = plans.findById(planId).orElseThrow(() -> new IllegalArgumentException("Plan not found"));

        subscriptions.findFirstByUserIdAndStatusOrderByStartDateDesc(userId, SubscriptionStatus.ACTIVE)
            .ifPresent(existing -> {
                existing.setStatus(SubscriptionStatus.CANCELLED);
            });

        Subscription subscription = new Subscription();
        subscription.setUser(user);
        subscription.setPlan(plan);
        subscription.setStartDate(LocalDate.now());
        subscription.setRenewalDate(nextRenewal(plan));
        return subscriptions.save(subscription);
    }

    @Transactional
    public Subscription changePlan(Long userId, Long planId) {
        Subscription subscription = subscriptions
            .findFirstByUserIdAndStatusOrderByStartDateDesc(userId, SubscriptionStatus.ACTIVE)
            .orElseThrow(() -> new IllegalArgumentException("No active subscription found"));
        Plan plan = plans.findById(planId).orElseThrow(() -> new IllegalArgumentException("Plan not found"));

        subscription.setPlan(plan);
        subscription.setRenewalDate(nextRenewal(plan));
        return subscription;
    }

    @Transactional
    public Subscription cancel(Long userId) {
        Subscription subscription = subscriptions
            .findFirstByUserIdAndStatusOrderByStartDateDesc(userId, SubscriptionStatus.ACTIVE)
            .orElseThrow(() -> new IllegalArgumentException("No active subscription found"));
        subscription.setStatus(SubscriptionStatus.CANCELLED);
        return subscription;
    }

    @Transactional
    public List<Subscription> forUser(Long userId) {
        return subscriptions.findByUserIdOrderByStartDateDesc(userId);
    }

    private LocalDate nextRenewal(Plan plan) {
        if (isSixMonthPlan(plan)) {
            return LocalDate.now().plusMonths(6);
        }

        return switch (plan.getBillingCycle()) {
            case YEARLY -> LocalDate.now().plusYears(1);
            case SIX_MONTHS -> LocalDate.now().plusMonths(6);
            case MONTHLY -> LocalDate.now().plusMonths(1);
        };
    }

    private boolean isSixMonthPlan(Plan plan) {
        return plan.getName() != null && plan.getName().toLowerCase().contains("6 months");
    }

}

