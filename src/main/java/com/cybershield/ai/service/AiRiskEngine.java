package com.cybershield.ai.service;

import org.springframework.stereotype.Service;

@Service
public class AiRiskEngine {
    public int appRiskScore(int dangerousPermissions, boolean camera, boolean mic, boolean location, boolean unknownSource) {
        int score = 100;
        score -= dangerousPermissions * 5;
        if (camera) score -= 15;
        if (mic) score -= 15;
        if (location) score -= 10;
        if (unknownSource) score -= 20;
        return Math.max(score, 0);
    }

    public int wifiRiskScore(String encryptionType, int signalStrength) {
        int score = 100;
        String enc = encryptionType == null ? "" : encryptionType.trim().toUpperCase();
        if (enc.contains("OPEN") || enc.contains("NONE")) score -= 40;
        if (enc.contains("WEP")) score -= 30;
        if ("WPA".equals(enc)) score -= 10;
        if (signalStrength < 35) score -= 10;
        return Math.max(score, 0);
    }

    public int keyloggerRiskScore(boolean keyboardHook, boolean accessibilityAccess, boolean clipboardAccess,
                                  boolean startupPersistence, boolean unsignedApp, boolean networkActivity) {
        int score = 100;
        if (keyboardHook) score -= 30;
        if (accessibilityAccess) score -= 20;
        if (clipboardAccess) score -= 12;
        if (startupPersistence) score -= 15;
        if (unsignedApp) score -= 13;
        if (networkActivity) score -= 18;
        if (keyboardHook && networkActivity) score -= 12;
        if (accessibilityAccess && startupPersistence) score -= 8;
        return Math.max(score, 0);
    }

    public String classifyThreat(int score) {
        if (score >= 80) return "SAFE";
        if (score >= 60) return "SUSPICIOUS";
        if (score >= 40) return "HIGH_RISK";
        return "CRITICAL";
    }

    public String recommendation(String threatLevel) {
        return switch (threatLevel) {
            case "SAFE" -> "System looks safe. Continue regular monitoring.";
            case "SUSPICIOUS" -> "Review app permissions and avoid unknown WiFi networks.";
            case "HIGH_RISK" -> "Remove risky apps, change WiFi network, and enable strong authentication.";
            default -> "Critical threat detected. Disconnect network and perform full security audit.";
        };
    }
}
