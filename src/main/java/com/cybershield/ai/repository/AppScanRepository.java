package com.cybershield.ai.repository;

import com.cybershield.ai.model.AppScan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AppScanRepository extends JpaRepository<AppScan, Long> {
    default Optional<AppScan> findByUsername(String username) { return Optional.empty(); }
}
