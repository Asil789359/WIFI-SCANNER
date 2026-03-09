import { SecurityType, RiskLevel, SecurityAnalysis, WiFiNetwork, ChannelCongestion } from '../types';

// Security level mapping based on encryption type
const securityLevels: Record<SecurityType, { risk: RiskLevel; recommendation: string }> = {
  'WPA3': {
    risk: 'Low',
    recommendation: 'Excellent! Your network uses the latest security protocol.'
  },
  'WPA2-Enterprise': {
    risk: 'Low',
    recommendation: 'Good security with enterprise authentication. Ensure valid certificates.'
  },
  'WPA2-PSK': {
    risk: 'Medium',
    recommendation: 'Consider upgrading to WPA3. Use a strong, unique password.'
  },
  'WPA': {
    risk: 'High',
    recommendation: 'Urgent: Upgrade to WPA2 or WPA3. This protocol is obsolete and vulnerable.'
  },
  'WEP': {
    risk: 'Critical',
    recommendation: 'CRITICAL: Replace immediately. WEP can be cracked in minutes.'
  },
  'Open': {
    risk: 'Critical',
    recommendation: 'CRITICAL: Add encryption immediately. Avoid using for sensitive data.'
  }
};

export function analyzeSecurity(security: SecurityType): SecurityAnalysis {
  const analysis = securityLevels[security];
  
  const details: Record<SecurityType, string> = {
    'WPA3': 'Wi-Fi Protected Access 3 provides strongest current encryption with SAE handshake.',
    'WPA2-Enterprise': 'WPA2 with RADIUS authentication. Most secure for business networks.',
    'WPA2-PSK': 'WPA2 with pre-shared key. Common for home networks. Vulnerable to offline attacks.',
    'WPA': 'Outdated protocol with known vulnerabilities. Should be replaced.',
    'WEP': 'Deprecated encryption. Can be cracked in under 5 minutes with publicly available tools.',
    'Open': 'No encryption. All traffic is visible to anyone nearby.'
  };

  return {
    risk: analysis.risk,
    recommendation: analysis.recommendation,
    details: details[security]
  };
}

export function getSignalQuality(signal: number): { quality: string; bars: number; color: string } {
  if (signal >= -50) {
    return { quality: 'Excellent', bars: 5, color: '#10b981' };
  } else if (signal >= -60) {
    return { quality: 'Good', bars: 4, color: '#00d4aa' };
  } else if (signal >= -70) {
    return { quality: 'Fair', bars: 3, color: '#f59e0b' };
  } else if (signal >= -80) {
    return { quality: 'Poor', bars: 2, color: '#f97316' };
  } else {
    return { quality: 'Very Poor', bars: 1, color: '#ef4444' };
  }
}

export function getRiskBadgeClass(risk: RiskLevel): string {
  switch (risk) {
    case 'Low':
      return 'badge-success';
    case 'Medium':
      return 'badge-warning';
    case 'High':
      return 'badge-danger';
    case 'Critical':
      return 'badge-danger';
    default:
      return 'badge-info';
  }
}

export function analyzeChannelCongestion(networks: WiFiNetwork[]): ChannelCongestion[] {
  const channelMap = new Map<number, WiFiNetwork[]>();
  
  // 2.4GHz channels (1-14)
  const channels2_4 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  // 5GHz channels (common ones)
  const channels5 = [36, 40, 44, 48, 52, 56, 60, 64, 100, 104, 108, 112, 116, 120, 124, 128, 132, 136, 140, 144, 149, 153, 157, 161, 165];
  
  const allChannels = [...channels2_4, ...channels5];
  
  allChannels.forEach(channel => {
    channelMap.set(channel, []);
  });
  
  networks.forEach(network => {
    const existing = channelMap.get(network.channel) || [];
    existing.push(network);
    channelMap.set(network.channel, existing);
  });
  
  const congestion: ChannelCongestion[] = [];
  
  channelMap.forEach((nets, channel) => {
    if (nets.length > 0) {
      congestion.push({
        channel,
        count: nets.length,
        networks: nets
      });
    }
  });
  
  return congestion.sort((a, b) => b.count - a.count);
}

export function getOptimalChannel(networks: WiFiNetwork[], band: '2.4GHz' | '5GHz'): number {
  const bandNetworks = networks.filter(n => n.frequency === band);
  const congestion = analyzeChannelCongestion(bandNetworks);
  
  if (band === '2.4GHz') {
    // Non-overlapping channels for 2.4GHz
    const nonOverlapping = [1, 6, 11];
    const usedChannels = congestion.filter(c => nonOverlapping.includes(c.channel));
    
    if (usedChannels.length === 3) {
      // All non-overlapping channels used
      return nonOverlapping.reduce((best, ch) => {
        const bestCount = usedChannels.find(c => c.channel === best)?.count || 0;
        const chCount = usedChannels.find(c => c.channel === ch)?.count || 0;
        return chCount < bestCount ? ch : best;
      }, 6);
    }
    
    // Find least used non-overlapping channel
    const channelUsage = nonOverlapping.map(ch => ({
      channel: ch,
      count: usedChannels.find(c => c.channel === ch)?.count || 0
    }));
    
    return channelUsage.sort((a, b) => a.count - b.count)[0].channel;
  } else {
    // 5GHz - find least used
    const sorted = congestion.filter(c => c.channel >= 36 && c.channel <= 165);
    if (sorted.length === 0) return 36;
    return sorted[sorted.length - 1].channel;
  }
}

export function getSecurityStats(networks: WiFiNetwork[]): Record<SecurityType, number> {
  const stats: Record<SecurityType, number> = {
    'WPA3': 0,
    'WPA2-Enterprise': 0,
    'WPA2-PSK': 0,
    'WPA': 0,
    'WEP': 0,
    'Open': 0
  };
  
  networks.forEach(network => {
    stats[network.security]++;
  });
  
  return stats;
}

