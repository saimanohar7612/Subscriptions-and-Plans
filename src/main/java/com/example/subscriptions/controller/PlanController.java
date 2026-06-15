package com.example.subscriptions.controller;

import com.example.subscriptions.dto.Dto.PlanResponse;
import com.example.subscriptions.dto.Mapper;
import com.example.subscriptions.repository.PlanRepository;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/plans")
public class PlanController {
    private final PlanRepository plans;

    public PlanController(PlanRepository plans) {
        this.plans = plans;
    }

    @GetMapping
    public List<PlanResponse> all() {
        return plans.findByActiveTrueOrderByPriceAsc().stream().map(Mapper::toPlan).toList();
    }

    @GetMapping("/search")
    public List<PlanResponse> search(@RequestParam(defaultValue = "") String q) {
        if (q == null || q.isBlank()) {
            return all();
        }
        return plans.search(q.trim()).stream().map(Mapper::toPlan).toList();
    }
}

