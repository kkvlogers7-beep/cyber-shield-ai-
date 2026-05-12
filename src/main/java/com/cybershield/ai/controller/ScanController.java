package com.cybershield.ai.controller;

import com.cybershield.ai.model.*;
import com.cybershield.ai.service.ScanService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ScanController {
    private final ScanService scanService;
    public ScanController(ScanService scanService) { this.scanService = scanService; }

    @PostMapping("/wifi/scan")
    public WifiScan scanWifi(@RequestBody WifiScan scan) { return scanService.scanWifi(scan); }

    @PostMapping("/apps/scan")
    public AppScan scanApp(@RequestBody AppScan scan) { return scanService.scanApp(scan); }

    @PostMapping("/keyloggers/scan")
    public KeyloggerScan scanKeylogger(@RequestBody KeyloggerScan scan) { return scanService.scanKeylogger(scan); }

    @GetMapping("/wifi/history")
    public List<WifiScan> wifiHistory() { return scanService.wifiHistory(); }

    @GetMapping("/apps/history")
    public List<AppScan> appHistory() { return scanService.appHistory(); }

    @GetMapping("/keyloggers/history")
    public List<KeyloggerScan> keyloggerHistory() { return scanService.keyloggerHistory(); }

    @GetMapping("/alerts")
    public List<AlertLog> alerts() { return scanService.alerts(); }
}
