package com.cybershield.ai.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class KeyloggerScan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String appName;
    private String processName;
    private boolean keyboardHook;
    private boolean accessibilityAccess;
    private boolean clipboardAccess;
    private boolean startupPersistence;
    private boolean unsignedApp;
    private boolean networkActivity;
    private int riskScore;
    private String threatLevel;
    private String recommendation;
    private LocalDateTime scannedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAppName() { return appName; }
    public void setAppName(String appName) { this.appName = appName; }
    public String getProcessName() { return processName; }
    public void setProcessName(String processName) { this.processName = processName; }
    public boolean isKeyboardHook() { return keyboardHook; }
    public void setKeyboardHook(boolean keyboardHook) { this.keyboardHook = keyboardHook; }
    public boolean isAccessibilityAccess() { return accessibilityAccess; }
    public void setAccessibilityAccess(boolean accessibilityAccess) { this.accessibilityAccess = accessibilityAccess; }
    public boolean isClipboardAccess() { return clipboardAccess; }
    public void setClipboardAccess(boolean clipboardAccess) { this.clipboardAccess = clipboardAccess; }
    public boolean isStartupPersistence() { return startupPersistence; }
    public void setStartupPersistence(boolean startupPersistence) { this.startupPersistence = startupPersistence; }
    public boolean isUnsignedApp() { return unsignedApp; }
    public void setUnsignedApp(boolean unsignedApp) { this.unsignedApp = unsignedApp; }
    public boolean isNetworkActivity() { return networkActivity; }
    public void setNetworkActivity(boolean networkActivity) { this.networkActivity = networkActivity; }
    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }
    public String getThreatLevel() { return threatLevel; }
    public void setThreatLevel(String threatLevel) { this.threatLevel = threatLevel; }
    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
    public LocalDateTime getScannedAt() { return scannedAt; }
    public void setScannedAt(LocalDateTime scannedAt) { this.scannedAt = scannedAt; }
}
