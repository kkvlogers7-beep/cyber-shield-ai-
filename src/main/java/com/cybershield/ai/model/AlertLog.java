package com.cybershield.ai.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class AlertLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String alertType;
    private String message;
    private String threatLevel;
    private LocalDateTime createdAt = LocalDateTime.now();

    public AlertLog() {}
    public AlertLog(String alertType, String message, String threatLevel) {
        this.alertType = alertType; this.message = message; this.threatLevel = threatLevel;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAlertType() { return alertType; }
    public void setAlertType(String alertType) { this.alertType = alertType; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getThreatLevel() { return threatLevel; }
    public void setThreatLevel(String threatLevel) { this.threatLevel = threatLevel; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
