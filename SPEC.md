# Wi-Fi Security Scanner Application Specification

## 1. Project Overview

**Project Name:** WiFi Guardian - Security Scanner & Password Checker

**Project Type:** Desktop Application (Electron + React + Python)

**Core Feature Summary:** A comprehensive Wi-Fi security analysis tool that scans nearby networks, detects security vulnerabilities, analyzes signal strength, and checks Wi-Fi password strength.

**Target Users:** Home users concerned about network security, IT professionals, and security enthusiasts.

---

## 2. UI/UX Specification

### Layout Structure

**Window Model:**
- Main Window: Single-window application with tabbed navigation
- Modal Dialogs: Settings, Network Details, Password Analysis
- System Tray: Background scanning option

**Layout Areas:**
```
┌─────────────────────────────────────────────────────────┐
│  HEADER: App Title + Navigation Tabs + Settings Icon   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  MAIN CONTENT AREA                                      │
│  - Tab 1: Network Scanner                               │
│  - Tab 2: Password Checker                              │
│  - Tab 3: Security Report                               │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  FOOTER: Status Bar + Scan Progress + Connection Info  │
└─────────────────────────────────────────────────────────┘
```

### Visual Design

**Color Palette:**
- Primary Background: #0a0e17 (Deep Navy Black)
- Secondary Background: #151c28 (Dark Blue Gray)
- Card Background: #1a2332 (Slate Blue)
- Primary Accent: #00d4aa (Cyber Teal)
- Secondary Accent: #6366f1 (Electric Indigo)
- Warning: #f59e0b (Amber)
- Danger: #ef4444 (Crimson Red)
- Success: #10b981 (Emerald)
- Text Primary: #f1f5f9 (Off White)
- Text Secondary: #94a3b8 (Cool Gray)
- Border: #2d3748 (Charcoal)

**Typography:**
- Font Family: 'Inter', 'Segoe UI', system-ui, sans-serif
- Headings: 
  - H1: 28px, Bold (700)
  - H2: 22px, SemiBold (600)
  - H3: 18px, SemiBold (600)
- Body: 14px, Regular (400)
- Small/Caption: 12px, Regular (400)
- Monospace (data): 'JetBrains Mono', 'Consolas', monospace

**Spacing System:**
- Base unit: 4px
- Margins: 16px, 24px, 32px
- Padding: 12px, 16px, 24px
- Card gap: 16px
- Border radius: 8px (cards), 4px (buttons), 12px (modals)

**Visual Effects:**
- Card shadows: 0 4px 20px rgba(0, 0, 0, 0.3)
- Hover glow: 0 0 20px rgba(0, 212, 170, 0.2)
- Glassmorphism on modals: backdrop-filter: blur(10px)
- Gradient accents: linear-gradient(135deg, #00d4aa, #6366f1)
- Signal strength bars with animated gradients

### Components

**Navigation Tabs:**
- Three tabs: Scanner | Password Checker | Reports
- Active state: Underline with accent color + glow
- Hover: Subtle background highlight

**Network Card:**
- SSID name (truncate with ellipsis if long)
- Security badge (WPA3/WPA2/WPA/WEP/None)
- Signal strength indicator (5-bar visual)
- Channel number
- Risk level badge (High/Medium/Low)
- Expand button for details

**Signal Strength Indicator:**
- 5 bars visualization
- Colors: Excellent (#10b981), Good (#00d4aa), Fair (#f59e0b), Poor (#ef4444)

**Password Input:**
- Secure input field with show/hide toggle
- Real-time strength meter
- Color-coded feedback

**Action Buttons:**
- Primary: Filled with gradient
- Secondary: Outlined
- Danger: Red tint for destructive actions
- States: Default, Hover (glow), Active (pressed), Disabled (50% opacity)

**Progress Indicators:**
- Scanning animation: Pulsing radar effect
- Loading: Spinner with accent color

---

## 3. Functional Specification

### Core Features

#### 3.1 Network Scanner
- **Scan Networks:** Button to trigger Wi-Fi scan
- **Auto-refresh:** Optional periodic scanning (30s, 60s, 120s intervals)
- **Display Results:** List all detected networks with details
- **Sorting:** By signal strength, security level, channel
- **Filtering:** By security type, signal strength

#### 3.2 Network Information Display
For each detected network:
- **SSID:** Network name
- **BSSID:** Access point MAC address
- **Security:** Encryption type (WPA3, WPA2-PSK, WPA2-Enterprise, WPA, WEP, Open)
- **Signal Strength:** dBm value + visual indicator
- **Channel:** Wi-Fi channel number
- **Frequency:** 2.4GHz or 5GHz band
- **Vendor:** Access point manufacturer (from MAC OUI)

#### 3.3 Security Analysis
- **Risk Assessment:**
  - WPA3: Low risk (Secure)
  - WPA2-Enterprise: Low risk (Secure with certificate)
  - WPA2-PSK: Medium risk (outdated but common)
  - WPA: High risk (outdated)
  - WEP: Critical risk (easily cracked)
  - Open: Critical risk (no encryption)
- **Recommendations:** Actionable security advice per network

#### 3.4 Signal Strength Analysis
- **dBm to Quality conversion:**
  - Excellent: >= -50 dBm
  - Good: -50 to -60 dBm
  - Fair: -60 to -70 dBm
  - Poor: < -70 dBm
- **Channel Congestion:** Detect networks on same channel

#### 3.5 Channel Congestion Detection
- Group networks by channel
- Highlight crowded channels
- Suggest optimal channel

#### 3.6 Wi-Fi Password Strength Checker
- **Input:** Password field
- **Analysis:**
  - Length check (minimum 8, recommended 12+)
  - Character variety (uppercase, lowercase, numbers, symbols)
  - Common pattern detection
  - Dictionary word detection
  - Entropy calculation
- **Crack Time Estimation:**
  - Based on modern GPU hash rate
  - Multiple scenarios (online, offline, distributed)
- **Strength Rating:** Weak, Fair, Good, Strong, Very Strong

### User Interactions and Flows

**Flow 1: Network Scanning**
1. User clicks "Scan Networks" button
2. App requests Wi-Fi scan (Python backend)
3. Loading indicator shows scanning progress
4. Results populate in network list
5. User can sort/filter results
6. User clicks network card for details

**Flow 2: Password Check**
1. User navigates to Password Checker tab
2. User enters Wi-Fi password
3. Real-time analysis shows strength meter
4. Detailed breakdown displays below
5. Recommendations shown for improvement

**Flow 3: View Reports**
1. User navigates to Reports tab
2. Summary of scanned networks shown
3. Security statistics displayed
4. Export option available

### Data Flow & Processing

**Architecture:**
```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React UI      │────▶│  Electron IPC   │────▶│  Python Backend │
│   (Renderer)    │◀────│   (Main Proc)   │◀────│  (Wi-Fi Scan)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**Key Modules:**

1. **Frontend (React)**
   - `App.tsx` - Main application component
   - `components/NetworkScanner.tsx` - Scanner UI
   - `components/PasswordChecker.tsx` - Password tool
   - `components/NetworkCard.tsx` - Network display
   - `components/SignalIndicator.tsx` - Signal visual
   - `utils/securityAnalysis.ts` - Risk calculations
   - `utils/passwordStrength.ts` - Password analysis

2. **Backend (Python)**
   - `scanner.py` - Wi-Fi scanning logic
   - `wifi_security.py` - Security analysis
   - `channel_analysis.py` - Channel congestion

3. **Electron Main Process**
   - `main.js` - Window management, IPC handlers
   - `preload.js` - Secure bridge between processes

### Edge Cases

- **No Wi-Fi Adapter:** Show error message, disable scanning
- **Scan Permission Denied:** Guide user to run as administrator
- **No Networks Found:** Display "No networks in range" message
- **Scan Timeout:** Show retry option after 30 seconds
- **Invalid Password Input:** Handle special characters gracefully
- **Long SSIDs:** Truncate with ellipsis, show full on hover
- **Mixed Security Types:** Handle networks with multiple security configs

---

## 4. Acceptance Criteria

### Functional Criteria
- [ ] Application launches without errors
- [ ] Network scan button triggers scan process
- [ ] Detected networks display with all information fields
- [ ] Signal strength shows accurate dBm and visual indicator
- [ ] Security type correctly identified for each network
- [ ] Risk level assigned based on security type
- [ ] Password strength checker analyzes input in real-time
- [ ] Crack time estimation provides reasonable values
- [ ] Tab navigation works correctly
- [ ] Window controls (minimize, maximize, close) function properly

### Visual Criteria
- [ ] Dark theme applied consistently
- [ ] Color palette matches specification
- [ ] Typography hierarchy is clear
- [ ] Cards have proper shadows and borders
- [ ] Signal indicators animate smoothly
- [ ] Hover states provide visual feedback
- [ ] Loading states are visible during scans
- [ ] Responsive layout within window bounds

### Performance Criteria
- [ ] Application starts within 5 seconds
- [ ] UI remains responsive during scanning
- [ ] Network list scrolls smoothly with 50+ entries

---

## 5. Technical Notes

### Wi-Fi Scanning Limitations

**Windows:** Native Wi-Fi scanning requires elevated privileges or Windows API usage. For this application, we'll use a simulated approach with realistic test data for demonstration, as actual Wi-Fi scanning on Windows requires:
- Native Wi-Fi API (WlanScan)
- Administrator privileges
- Compatible wireless card

**Linux:** Full support with `iwlist` or `nmcli` commands

**macOS:** Limited support via `airport` command

### Security Considerations

This application is designed for:
- Educational purposes
- Personal network security assessment
- Legitimate security auditing (with proper authorization)

The password checker runs locally and does NOT transmit any data.

---

## 6. File Structure

```
wifi/
├── SPEC.md
├── package.json
├── electron/
│   ├── main.js
│   └── preload.js
├── src/
│   ├── App.tsx
│   ├── index.tsx
│   ├── index.css
│   ├── components/
│   │   ├── NetworkScanner.tsx
│   │   ├── PasswordChecker.tsx
│   │   ├── NetworkCard.tsx
│   │   ├── SignalIndicator.tsx
│   │   └── Header.tsx
│   └── utils/
│       ├── securityAnalysis.ts
│       └── passwordStrength.ts
└── python/
    └── scanner.py
```

