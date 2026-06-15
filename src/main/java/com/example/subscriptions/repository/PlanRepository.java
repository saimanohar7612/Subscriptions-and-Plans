package com.example.subscriptions.repository;

import com.example.subscriptions.entity.Plan;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PlanRepository extends JpaRepository<Plan, Long> {
    Optional<Plan> findByName(String name);

    List<Plan> findByActiveTrueOrderByPriceAsc();

    @Query("""
        select distinct p from Plan p
        left join p.features f
        left join p.tags t
        where p.active = true and (
            lower(p.name) like lower(concat('%', :query, '%')) or
            lower(p.shortDescription) like lower(concat('%', :query, '%')) or
            lower(p.longDescription) like lower(concat('%', :query, '%')) or
            lower(f) like lower(concat('%', :query, '%')) or
            lower(t) like lower(concat('%', :query, '%'))
        )
        order by p.price asc
        """)
    List<Plan> search(@Param("query") String query);
}

