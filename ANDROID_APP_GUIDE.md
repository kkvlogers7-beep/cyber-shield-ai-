# Android Premium UI Module Guide

Package suggestion: `com.example.cybershieldai`

## Required permissions
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

## Screens
- SplashActivity
- LoginActivity
- DashboardActivity
- WifiAnalyzerActivity
- AppScannerActivity
- AlertsActivity

The Android app can call these backend APIs:
- POST `/api/wifi/scan`
- POST `/api/apps/scan`
- GET `/api/alerts`
