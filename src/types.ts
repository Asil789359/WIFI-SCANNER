// WiFi Network Types
export interface WiFiNetwork {
  ssid: string;
  bssid: string;
  security: SecurityType;
  signal: number;
  channel: number;
  frequency: '2.4GHz' | '5GHz';
  vendor: string;
}

export type SecurityType = 
  | 'WPA3'
  | 'WPA2-Enterprise'
  | 'WPA2-PSK'
  | 'WPA'
  | 'WEP'
  | 'Open';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface SecurityAnalysis {
  risk: RiskLevel;
  recommendation: string;
  details: string;
}

// Password Strength Types
export interface PasswordStrength {
  score: number;
  rating: 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong';
  crackTime: string;
  suggestions: string[];
  entropy: number;
}

// Channel Analysis Types
export interface ChannelCongestion {
  channel: number;
  count: number;
  networks: WiFiNetwork[];
}

// Electron API Types
export interface ElectronAPI {
  scanNetworks: () => Promise<WiFiNetwork[]>;
  getSystemInfo: () => Promise<{
    platform: string;
    version: string;
    electron: string;
    chrome: string;
    node: string;
  }>;
  platform: string;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

