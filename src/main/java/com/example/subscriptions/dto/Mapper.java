package com.example.subscriptions.dto;

import com.example.subscriptions.dto.Dto.PlanResponse;
import com.example.subscriptions.dto.Dto.SubscriptionResponse;
import com.example.subscriptions.dto.Dto.UserResponse;
import com.example.subscriptions.entity.Plan;
import com.example.subscriptions.entity.Subscription;
import com.example.subscriptions.entity.User;

public class Mapper {
    private Mapper() {}

    public static UserResponse toUser(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail());
    }

    public static PlanResponse toPlan(Plan plan) {
        return new PlanResponse(
            plan.getId(),
            plan.getName(),
            plan.getPrice(),
            plan.getBillingCycle(),
            plan.getShortDescription(),
            plan.getLongDescription(),
            java.util.List.copyOf(plan.getFeatures()),
            java.util.List.copyOf(plan.getTags())
        );
    }

    public static SubscriptionResponse toSubscription(Subscription subscription) {
        return new SubscriptionResponse(
            subscription.getId(),
            toUser(subscription.getUser()),
            toPlan(subscription.getPlan()),
            subscription.getStatus(),
            subscription.getStartDate(),
            subscription.getRenewalDate()
        );
    }

}
