import React from 'react';
import { getSignalQuality } from '../utils/securityAnalysis';

interface SignalIndicatorProps {
  signal: number;
  showLabel?: boolean;
}

const SignalIndicator: React.FC<SignalIndicatorProps> = ({ signal, showLabel = true }) => {
  const { quality, bars, color } = getSignalQuality(signal);

  return (
    <div className="signal-indicator">
      <div className="signal-bars">
        {[1, 2, 3, 4, 5].map((bar) => (
          <div
            key={bar}
            className={`signal-bar ${bar <= bars ? 'active' : ''}`}
            style={{
              height: `${bar * 4}px`,
              backgroundColor: bar <= bars ? color : 'var(--border)'
            }}
          />
        ))}
      </div>
      {showLabel && (
        <span className="signal-label" style={{ color }}>
          {quality}
        </span>
      )}
      
      <style>{`
        .signal-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .signal-bars {
          display: flex;
          align-items: flex-end;
          gap: 2px;
          height: 20px;
        }
        
        .signal-bar {
          width: 4px;
          border-radius: 1px;
          transition: background-color var(--transition-fast);
        }
        
        .signal-bar.active {
          box-shadow: 0 0 6px currentColor;
        }
        
        .signal-label: 11px;
          font-weight: 500 {
          font-size;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  );
};

export default SignalIndicator;

