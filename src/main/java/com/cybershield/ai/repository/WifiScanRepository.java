package com.cybershield.ai.repository;

import com.cybershield.ai.model.WifiScan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WifiScanRepository extends JpaRepository<WifiScan, Long> {
    default Optional<WifiScan> findByUsername(String username) { return Optional.empty(); }
}
