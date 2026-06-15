package com.example.subscriptions.repository;

import com.example.subscriptions.entity.Subscription;
import com.example.subscriptions.entity.SubscriptionStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    List<Subscription> findByUserIdOrderByStartDateDesc(Long userId);
    Optional<Subscription> findFirstByUserIdAndStatusOrderByStartDateDesc(Long userId, SubscriptionStatus status);
}

