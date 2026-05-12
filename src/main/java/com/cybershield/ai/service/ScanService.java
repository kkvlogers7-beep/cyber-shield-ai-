package com.cybershield.ai.service;

import com.cybershield.ai.model.*;
import com.cybershield.ai.repository.*;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ScanService {
    private final AiRiskEngine aiRiskEngine;
    private final WifiScanRepository wifiRepo;
    private final AppScanRepository appRepo;
    private final KeyloggerScanRepository keyloggerRepo;
    private final AlertRepository alertRepo;

    public ScanService(AiRiskEngine aiRiskEngine, WifiScanRepository wifiRepo, AppScanRepository appRepo,
                       KeyloggerScanRepository keyloggerRepo, AlertRepository alertRepo) {
        this.aiRiskEngine = aiRiskEngine; this.wifiRepo = wifiRepo; this.appRepo = appRepo;
        this.keyloggerRepo = keyloggerRepo; this.alertRepo = alertRepo;
    }

    public WifiScan scanWifi(WifiScan scan) {
        int score = aiRiskEngine.wifiRiskScore(scan.getEncryptionType(), scan.getSignalStrength());
        String level = aiRiskEngine.classifyThreat(score);
        scan.setRiskScore(score); scan.setThreatLevel(level); scan.setRecommendation(aiRiskEngine.recommendation(level));
        if (!"SAFE".equals(level)) alertRepo.save(new AlertLog("WIFI", "WiFi risk detected for " + scan.getSsid(), level));
        return wifiRepo.save(scan);
    }

    public AppScan scanApp(AppScan scan) {
        int score = aiRiskEngine.appRiskScore(scan.getDangerousPermissions(), scan.isCameraAccess(), scan.isMicAccess(), scan.isLocationAccess(), scan.isUnknownSource());
        String level = aiRiskEngine.classifyThreat(score);
        scan.setRiskScore(score); scan.setThreatLevel(level); scan.setAiAdvice(aiRiskEngine.recommendation(level));
        if (!"SAFE".equals(level)) alertRepo.save(new AlertLog("APP_PERMISSION", "Risky permissions found in " + scan.getAppName(), level));
        return appRepo.save(scan);
    }

    public KeyloggerScan scanKeylogger(KeyloggerScan scan) {
        int score = aiRiskEngine.keyloggerRiskScore(scan.isKeyboardHook(), scan.isAccessibilityAccess(),
            scan.isClipboardAccess(), scan.isStartupPersistence(), scan.isUnsignedApp(), scan.isNetworkActivity());
        String level = aiRiskEngine.classifyThreat(score);
        scan.setRiskScore(score);
        scan.setThreatLevel(level);
        scan.setRecommendation(aiRiskEngine.recommendation(level));
        if (!"SAFE".equals(level)) {
            alertRepo.save(new AlertLog("KEYLOGGER_DETECTION", "Possible keylogger behavior found in " + scan.getAppName(), level));
        }
        return keyloggerRepo.save(scan);
    }

    public List<WifiScan> wifiHistory() { return wifiRepo.findAll(); }
    public List<AppScan> appHistory() { return appRepo.findAll(); }
    public List<KeyloggerScan> keyloggerHistory() { return keyloggerRepo.findAll(); }
    public List<AlertLog> alerts() { return alertRepo.findAll(); }
}
