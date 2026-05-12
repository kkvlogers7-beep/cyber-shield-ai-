package com.cybershield.ai.repository;

import com.cybershield.ai.model.AlertLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AlertRepository extends JpaRepository<AlertLog, Long> {
    default Optional<AlertLog> findByUsername(String username) { return Optional.empty(); }
}
