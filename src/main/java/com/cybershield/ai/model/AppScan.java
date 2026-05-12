package com.cybershield.ai.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class AppScan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String appName;
    private String packageName;
    private int dangerousPermissions;
    private boolean cameraAccess;
    private boolean micAccess;
    private boolean locationAccess;
    private boolean unknownSource;
    private int riskScore;
    private String threatLevel;
    private String aiAdvice;
    private LocalDateTime scannedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAppName() { return appName; }
    public void setAppName(String appName) { this.appName = appName; }
    public String getPackageName() { return packageName; }
    public void setPackageName(String packageName) { this.packageName = packageName; }
    public int getDangerousPermissions() { return dangerousPermissions; }
    public void setDangerousPermissions(int dangerousPermissions) { this.dangerousPermissions = dangerousPermissions; }
    public boolean isCameraAccess() { return cameraAccess; }
    public void setCameraAccess(boolean cameraAccess) { this.cameraAccess = cameraAccess; }
    public boolean isMicAccess() { return micAccess; }
    public void setMicAccess(boolean micAccess) { this.micAccess = micAccess; }
    public boolean isLocationAccess() { return locationAccess; }
    public void setLocationAccess(boolean locationAccess) { this.locationAccess = locationAccess; }
    public boolean isUnknownSource() { return unknownSource; }
    public void setUnknownSource(boolean unknownSource) { this.unknownSource = unknownSource; }
    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }
    public String getThreatLevel() { return threatLevel; }
    public void setThreatLevel(String threatLevel) { this.threatLevel = threatLevel; }
    public String getAiAdvice() { return aiAdvice; }
    public void setAiAdvice(String aiAdvice) { this.aiAdvice = aiAdvice; }
    public LocalDateTime getScannedAt() { return scannedAt; }
    public void setScannedAt(LocalDateTime scannedAt) { this.scannedAt = scannedAt; }
}
