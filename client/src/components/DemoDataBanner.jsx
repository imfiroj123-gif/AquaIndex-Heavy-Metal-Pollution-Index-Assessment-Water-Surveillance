import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

const DemoDataBanner = ({ visible = true }) => {
  if (!visible) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, rgba(168, 85, 247, 0.12) 0%, rgba(6, 182, 212, 0.1) 100%)',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        borderRadius: 'var(--radius-md)',
        padding: '0.65rem 1rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        fontSize: '0.84rem',
        color: 'var(--text-main)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', flex: '1 1 32rem', minWidth: 0 }}>
        <Info size={18} style={{ color: '#6b21a8', flexShrink: 0 }} />
        <span>
          <strong style={{ color: '#6b21a8' }}>DEMONSTRATION DATASET ACTIVE:</strong> Measurements labeled with{' '}
          <span className="badge badge-demo" style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem' }}>Demo</span>{' '}
          are synthetic environmental baselines provided for system validation and methodology illustration.
        </span>
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'normal', marginLeft: 'auto' }}>
        Not certified field measurements
      </div>
    </div>
  );
};

export default DemoDataBanner;
