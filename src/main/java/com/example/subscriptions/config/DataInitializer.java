package com.example.subscriptions.config;

import com.example.subscriptions.entity.BillingCycle;
import com.example.subscriptions.entity.Plan;
import com.example.subscriptions.repository.PlanRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedPlans(PlanRepository plans) {
        return args -> {
            plans.findAll().forEach(plan -> {
                if (plan.getBillingCycle() == BillingCycle.SIX_MONTHS) {
                    plan.setBillingCycle(BillingCycle.MONTHLY);
                }
                plan.setActive(false);
                plans.save(plan);
            });

            savePlan(plans,
                "Monthly Plan",
                "299.00",
                BillingCycle.MONTHLY,
                "Flexible monthly access for individuals.",
                "Pay month to month with renewal tracking and recent activity logs.",
                List.of("Monthly renewal", "Single active plan", "Basic activity logs"),
                List.of("Monthly", "INR")
            );
            savePlan(plans,
                "6 Months Plan",
                "899.00",
                BillingCycle.MONTHLY,
                "Lower monthly rate with a 6-month commitment.",
                "Use a 6-month billing cycle with plan switching, cancellation history, and richer search.",
                List.of("6-month renewal", "Plan changes", "Searchable plan catalog"),
                List.of("Popular", "6 months")
            );
            savePlan(plans,
                "Yearly Plan",
                "2999.00",
                BillingCycle.YEARLY,
                "Best monthly value for a yearly plan.",
                "Use annual billing with long-term renewal visibility and detailed subscription logs.",
                List.of("Yearly renewal", "Detailed logs", "Priority plan options"),
                List.of("Yearly", "Best value")
            );
        };
    }

    private void savePlan(PlanRepository plans, String name, String price, BillingCycle billingCycle,
                          String shortDescription, String longDescription, List<String> features, List<String> tags) {
        Plan plan = plans.findByName(name).orElseGet(Plan::new);
        plan.setName(name);
        plan.setPrice(new BigDecimal(price));
        plan.setBillingCycle(billingCycle);
        plan.setShortDescription(shortDescription);
        plan.setLongDescription(longDescription);
        plan.setFeatures(features);
        plan.setTags(tags);
        plan.setActive(true);
        plans.save(plan);
    }
}
