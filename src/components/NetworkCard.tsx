import React, { useState } from 'react';
import { WiFiNetwork } from '../types';
import { analyzeSecurity, getRiskBadgeClass } from '../utils/securityAnalysis';
import SignalIndicator from './SignalIndicator';

interface NetworkCardProps {
  network: WiFiNetwork;
}

const NetworkCard: React.FC<NetworkCardProps> = ({ network }) => {
  const [expanded, setExpanded] = useState(false);
  const securityAnalysis = analyzeSecurity(network.security);
  const riskBadgeClass = getRiskBadgeClass(securityAnalysis.risk);

  const getSecurityBadgeClass = (security: string): string => {
    switch (security) {
      case 'WPA3': return 'badge-success';
      case 'WPA2-Enterprise':
      case 'WPA2-PSK': return 'badge-info';
      case 'WPA': return 'badge-warning';
      case 'WEP':
      case 'Open': return 'badge-danger';
      default: return 'badge-info';
    }
  };

  return (
    <div className="network-card" onClick={() => setExpanded(!expanded)}>
      <div className="network-main">
        <div className="network-info">
          <div className="network-name">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M1.42 9a16 16 0 0 1 21.16 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <circle cx="12" cy="20" r="1" />
            </svg>
            <span className="ssid">{network.ssid}</span>
          </div>
          <div className="network-meta">
            <span className={`badge ${getSecurityBadgeClass(network.security)}`}>
              {network.security}
            </span>
            <span className="channel-badge">CH {network.channel}</span>
            <span className="frequency-badge">{network.frequency}</span>
          </div>
        </div>
        
        <div className="network-stats">
          <SignalIndicator signal={network.signal} showLabel={false} />
          <span className="signal-value">{network.signal} dBm</span>
          <span className={`badge ${riskBadgeClass}`}>
            {securityAnalysis.risk}
          </span>
          <svg 
            className={`expand-icon ${expanded ? 'expanded' : ''}`}
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
          >
            <polyline points="6,9 12,15 18,9" />
          </svg>
        </div>
      </div>
      
      {expanded && (
        <div className="network-details">
          <div className="detail-row">
            <span className="detail-label">BSSID</span>
            <span className="detail-value text-mono">{network.bssid}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Vendor</span>
            <span className="detail-value">{network.vendor}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Signal Quality</span>
            <span className="detail-value">
              <SignalIndicator signal={network.signal} />
            </span>
          </div>
          <div className="security-recommendation">
            <h4>Security Analysis</h4>
            <p className="recommendation-text">{securityAnalysis.recommendation}</p>
            <p className="details-text">{securityAnalysis.details}</p>
          </div>
        </div>
      )}
      
      <style>{`
        .network-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 16px;
          cursor: pointer;
          transition: all var(--transition-fast);
          animation: fadeIn 0.3s ease;
        }
        
        .network-card:hover {
          border-color: var(--accent-primary);
          box-shadow: var(--shadow-glow);
        }
        
        .network-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .network-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .network-name {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-primary);
        }
        
        .network-name svg {
          color: var(--accent-primary);
        }
        
        .ssid {
          font-weight: 600;
          font-size: 15px;
        }
        
        .network-meta {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .channel-badge,
        .frequency-badge {
          padding: 2px 8px;
          font-size: 11px;
          font-weight: 500;
          background: rgba(99, 102, 241, 0.2);
          color: var(--accent-secondary);
          border-radius: var(--radius-sm);
        }
        
        .network-stats {
          display: flex;
