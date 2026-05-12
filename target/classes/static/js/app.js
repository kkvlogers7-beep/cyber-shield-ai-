const state = {
  token: localStorage.getItem('cybershieldToken') || '',
  monitorTimer: null,
  typing: {
    startedAt: null,
    keyCount: 0,
    backspaces: 0,
    lastKeyAt: null,
    intervals: []
  },
  liveKeyCount: 0,
  cameraStream: null
};

const $ = (id) => document.getElementById(id);

async function apiRequest(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  const data = text ? parseJson(text) : {};

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return { error: text };
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function showJson(elementId, value) {
  $(elementId).textContent = JSON.stringify(value, null, 2);
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function updateLiveMonitor(status, detail, alertCount) {
  $('liveStatus').textContent = status;
  $('liveDetail').textContent = detail;
  $('liveUpdated').textContent = formatTime(new Date());

  if (typeof alertCount === 'number') {
    $('liveAlertCount').textContent = alertCount;
  }

  $('liveMonitor').classList.toggle('offline', status !== 'Live Monitor Active');
}

function severityClass(level) {
  return String(level || '').toLowerCase().replaceAll('_', '-');
}

function updateRiskCards(data, source) {
  $('score').textContent = `${data.riskScore}%`;
  $('level').textContent = data.threatLevel;
  $('scoreText').textContent = data.recommendation || data.aiAdvice || 'Scan completed';
  if (source === 'wifi') {
    $('wifiStatus').textContent = data.threatLevel;
  }
}

function displayKeyName(event) {
  if (event.key === ' ') {
    return 'Space';
  }

  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

function rhythmLabel(intervals) {
  if (intervals.length < 4) {
    return 'Learning';
  }

  const average = intervals.reduce((total, value) => total + value, 0) / intervals.length;
  if (average < 160) {
    return 'Fast';
  }
  if (average < 360) {
    return 'Steady';
  }
  return 'Careful';
}

function updateTypingAnalyzer() {
  const text = $('typingInput').value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const elapsedMinutes = state.typing.startedAt ? Math.max((Date.now() - state.typing.startedAt) / 60000, 1 / 60) : 0;
  const wpm = elapsedMinutes ? Math.round(words / elapsedMinutes) : 0;

  $('typingKeyCount').textContent = state.typing.keyCount;
  $('typingWordCount').textContent = words;
  $('typingWpm').textContent = `${wpm} WPM`;
  $('typingBackspaces').textContent = state.typing.backspaces;
  $('typingRhythm').textContent = rhythmLabel(state.typing.intervals);
  $('typingStatus').textContent = state.typing.keyCount
    ? 'Analyzing visible dashboard input locally.'
    : 'Analyzer is waiting for dashboard input.';
}

function recordTypingKey(event) {
  const ignoredKeys = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  if (ignoredKeys.includes(event.key)) {
    return;
  }

  const now = Date.now();
  if (!state.typing.startedAt) {
    state.typing.startedAt = now;
  }
  if (state.typing.lastKeyAt) {
    state.typing.intervals.push(now - state.typing.lastKeyAt);
    state.typing.intervals = state.typing.intervals.slice(-20);
  }

  state.typing.lastKeyAt = now;
  state.typing.keyCount += 1;
  if (event.key === 'Backspace') {
    state.typing.backspaces += 1;
  }

  $('typingLastKey').textContent = displayKeyName(event);
  updateTypingAnalyzer();
}

function resetTypingAnalyzer() {
  state.typing.startedAt = null;
  state.typing.keyCount = 0;
  state.typing.backspaces = 0;
  state.typing.lastKeyAt = null;
  state.typing.intervals = [];
  $('typingInput').value = '';
  $('typingLastKey').textContent = '--';
  updateTypingAnalyzer();
}

async function registerUser() {
  try {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: $('authUsername').value.trim(),
        email: $('authEmail').value.trim(),
        password: $('authPassword').value
      })
    });
    $('authStatus').textContent = `${data.message}: ${data.username}`;
  } catch (error) {
    $('authStatus').textContent = error.message;
  }
}

async function loginUser() {
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: $('authUsername').value.trim(),
        password: $('authPassword').value
      })
    });
    state.token = data.token;
    localStorage.setItem('cybershieldToken', data.token);
    $('authStatus').textContent = data.message;
  } catch (error) {
    $('authStatus').textContent = error.message;
  }
}

async function scanWifi() {
  try {
    const payload = {
      ssid: $('ssid').value.trim() || 'Demo WiFi',
      encryptionType: $('enc').value,
      signalStrength: Number($('signal').value || 60)
    };
    const data = await apiRequest('/api/wifi/scan', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showJson('wifiResult', data);
    updateRiskCards(data, 'wifi');
    await Promise.all([loadAlerts(), loadHistory()]);
  } catch (error) {
    $('wifiResult').textContent = error.message;
  }
}

async function scanApp() {
  try {
    const payload = {
      appName: $('appName').value.trim() || 'Demo App',
      packageName: $('pkg').value.trim() || 'com.demo.app',
      dangerousPermissions: Number($('perm').value || 0),
      cameraAccess: $('camera').checked,
      micAccess: $('mic').checked,
      locationAccess: $('loc').checked,
      unknownSource: $('unknown').checked
    };
    const data = await apiRequest('/api/apps/scan', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showJson('appResult', data);
    updateRiskCards(data, 'app');
    await Promise.all([loadAlerts(), loadHistory()]);
  } catch (error) {
    $('appResult').textContent = error.message;
  }
}

function keyloggerIndicatorCount() {
  return ['keyHook', 'keyAccessibility', 'keyClipboard', 'keyStartup', 'keyUnsigned', 'keyNetwork']
    .filter((id) => $(id).checked)
    .length;
}

function updateKeyloggerSummary(data) {
  const indicators = keyloggerIndicatorCount();
  $('keyRiskScore').textContent = `${data.riskScore}%`;
  $('keyThreatLevel').textContent = data.threatLevel;
  $('keyIndicatorCount').textContent = indicators;
  $('keyDetectionStatus').textContent = data.threatLevel === 'SAFE' ? 'No keylogger pattern' : 'Suspicious behavior';
  updateRiskCards(data, 'keylogger');
}

function recordLiveKey(event) {
  const ignoredKeys = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  if (ignoredKeys.includes(event.key)) {
    return;
  }

  state.liveKeyCount += 1;
  $('keyLiveCount').textContent = state.liveKeyCount;
  $('keyLiveLast').textContent = displayKeyName(event);
}

async function countVideoDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return 0;
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((device) => device.kind === 'videoinput').length;
  } catch (error) {
    return 0;
  }
}

function stopCameraVerification() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((track) => track.stop());
    state.cameraStream = null;
  }

  const preview = $('cameraPreview');
  if (preview) {
    preview.srcObject = null;
  }
  $('cameraStatus').textContent = 'Stopped';
  $('cameraDetail').textContent = 'Camera verification stopped.';
}

async function verifyCameraAccess() {
  if (!navigator.mediaDevices?.getUserMedia) {
    $('cameraStatus').textContent = 'Unsupported';
    $('cameraDetail').textContent = 'This browser does not support camera verification.';
    return;
  }

  try {
    stopCameraVerification();
    const deviceCountBefore = await countVideoDevices();
    state.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    $('cameraPreview').srcObject = state.cameraStream;
    const deviceCountAfter = await countVideoDevices();
    $('cameraCount').textContent = Math.max(deviceCountBefore, deviceCountAfter);
    $('cameraStatus').textContent = 'Verified';
    $('cameraDetail').textContent = 'Camera permission is active for this dashboard tab.';
  } catch (error) {
    $('cameraStatus').textContent = 'Blocked';
    $('cameraCount').textContent = await countVideoDevices();
    $('cameraDetail').textContent = error.message || 'Camera permission was denied or no camera was found.';
  }
}

async function scanKeylogger() {
  try {
    const payload = {
      appName: $('keyAppName').value.trim() || 'Unknown Input Monitor',
      processName: $('keyProcess').value.trim() || 'unknown-process',
      keyboardHook: $('keyHook').checked,
      accessibilityAccess: $('keyAccessibility').checked,
      clipboardAccess: $('keyClipboard').checked,
      startupPersistence: $('keyStartup').checked,
      unsignedApp: $('keyUnsigned').checked,
      networkActivity: $('keyNetwork').checked
    };
    const data = await apiRequest('/api/keyloggers/scan', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showJson('keyloggerResult', data);
    updateKeyloggerSummary(data);
    await Promise.all([loadAlerts(), loadHistory()]);
  } catch (error) {
    $('keyloggerResult').textContent = error.message;
    $('keyDetectionStatus').textContent = 'Scan failed';
  }
}

async function loadAlerts() {
  try {
    const data = await apiRequest('/api/alerts');
    $('alertCount').textContent = data.length;
    updateLiveMonitor('Live Monitor Active', 'API online | H2 demo database', data.length);
    $('alerts').innerHTML = data
      .slice()
      .reverse()
      .map((alert) => `<div class="event-row"><span class="severity ${severityClass(alert.threatLevel)}">${escapeHtml(alert.threatLevel)}</span><b>${escapeHtml(alert.alertType)}</b><span>${escapeHtml(alert.message)}</span></div>`)
      .join('') || '<p>No alerts yet</p>';
  } catch (error) {
    updateLiveMonitor('Live Monitor Offline', error.message);
    $('alerts').innerHTML = `<p>${error.message}</p>`;
  }
}

async function loadHistory() {
  try {
    const [wifiData, appData, keyloggerData] = await Promise.all([
      apiRequest('/api/wifi/history'),
      apiRequest('/api/apps/history'),
      apiRequest('/api/keyloggers/history')
    ]);

    $('wifiHistory').innerHTML = renderWifiHistory(wifiData);
    $('appHistory').innerHTML = renderAppHistory(appData);
    $('keyloggerHistory').innerHTML = renderKeyloggerHistory(keyloggerData);
  } catch (error) {
    $('wifiHistory').innerHTML = `<p>${error.message}</p>`;
    $('appHistory').innerHTML = '';
    $('keyloggerHistory').innerHTML = '';
  }
}

async function refreshLiveMonitor() {
  try {
    const [alertsData, wifiData, appData, keyloggerData] = await Promise.all([
      apiRequest('/api/alerts'),
      apiRequest('/api/wifi/history'),
      apiRequest('/api/apps/history'),
      apiRequest('/api/keyloggers/history')
    ]);
    $('alertCount').textContent = alertsData.length;
    $('wifiHistory').innerHTML = renderWifiHistory(wifiData);
    $('appHistory').innerHTML = renderAppHistory(appData);
    $('keyloggerHistory').innerHTML = renderKeyloggerHistory(keyloggerData);
    $('alerts').innerHTML = alertsData
      .slice()
      .reverse()
      .map((alert) => `<div class="event-row"><span class="severity ${severityClass(alert.threatLevel)}">${escapeHtml(alert.threatLevel)}</span><b>${escapeHtml(alert.alertType)}</b><span>${escapeHtml(alert.message)}</span></div>`)
      .join('') || '<p>No alerts yet</p>';
    updateLiveMonitor('Live Monitor Active', 'API online | auto-refresh 10s', alertsData.length);
  } catch (error) {
    updateLiveMonitor('Live Monitor Offline', error.message);
  }
}

function renderWifiHistory(items) {
  return items
    .slice()
    .reverse()
    .map((item) => `<div class="event-row"><span class="severity ${severityClass(item.threatLevel)}">${escapeHtml(item.threatLevel)}</span><b>${escapeHtml(item.ssid)}</b><span>${escapeHtml(item.encryptionType)} | ${escapeHtml(item.signalStrength)}% signal</span></div>`)
    .join('') || '<p>No WiFi scans yet</p>';
}

function renderAppHistory(items) {
  return items
    .slice()
    .reverse()
    .map((item) => `<div class="event-row"><span class="severity ${severityClass(item.threatLevel)}">${escapeHtml(item.threatLevel)}</span><b>${escapeHtml(item.appName)}</b><span>${escapeHtml(item.packageName)} | ${escapeHtml(item.dangerousPermissions)} permissions</span></div>`)
    .join('') || '<p>No app scans yet</p>';
}

function renderKeyloggerHistory(items) {
  return items
    .slice()
    .reverse()
    .map((item) => {
      const indicators = [
        item.keyboardHook ? 'keyboard hook' : '',
        item.accessibilityAccess ? 'accessibility' : '',
        item.clipboardAccess ? 'clipboard' : '',
        item.startupPersistence ? 'startup' : '',
        item.unsignedApp ? 'unsigned' : '',
        item.networkActivity ? 'network' : ''
      ].filter(Boolean).join(', ') || 'no suspicious indicators';
      return `<div class="event-row"><span class="severity ${severityClass(item.threatLevel)}">${escapeHtml(item.threatLevel)}</span><b>${escapeHtml(item.appName)}</b><span>${escapeHtml(item.processName)} | ${escapeHtml(indicators)}</span></div>`;
    })
    .join('') || '<p>No keylogger detections yet</p>';
}

function showSection(targetId) {
  const target = document.getElementById(targetId) ? targetId : 'overview';
  document.querySelectorAll('.view-section').forEach((section) => {
    section.classList.toggle('hidden', section.id !== target);
  });
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.target === target);
  });
}

function showSectionFromHash() {
  showSection(window.location.hash.replace('#', '') || 'overview');
}

document.addEventListener('DOMContentLoaded', () => {
  $('registerBtn').addEventListener('click', registerUser);
  $('loginBtn').addEventListener('click', loginUser);
  $('scanWifiBtn').addEventListener('click', scanWifi);
  $('scanAppBtn').addEventListener('click', scanApp);
  $('scanKeyloggerBtn').addEventListener('click', scanKeylogger);
  $('keyRunTest').addEventListener('keydown', recordLiveKey);
  $('verifyCameraBtn').addEventListener('click', verifyCameraAccess);
  $('stopCameraBtn').addEventListener('click', stopCameraVerification);
  $('refreshAlertsBtn').addEventListener('click', loadAlerts);
  $('refreshHistoryBtn').addEventListener('click', loadHistory);
  $('typingInput').addEventListener('keydown', recordTypingKey);
  $('typingInput').addEventListener('input', updateTypingAnalyzer);
  $('resetTypingBtn').addEventListener('click', resetTypingAnalyzer);

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => showSection(link.dataset.target));
  });
  window.addEventListener('hashchange', showSectionFromHash);

  $('authStatus').textContent = state.token ? 'Logged in with saved token' : 'Not logged in';
  showSectionFromHash();
  refreshLiveMonitor();
  state.monitorTimer = window.setInterval(refreshLiveMonitor, 10000);
});
