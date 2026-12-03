import React, { useState, useEffect } from 'react';
import {
  Menu,
  Activity,
  Home,
  Database,
  ShieldAlert,
  FlaskConical,
  LayoutDashboard,
  User,
  Plus,
  MapPin,
  TrendingUp,
  Layers,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { healthAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const routeTitles = {
  '/dashboard': 'Dashboard',
  '/samples/new': 'Add a sample',
  '/samples': 'Sample registry',
  '/analysis': 'Water analysis',
  '/map': 'Hotspot map',
  '/trends': 'Trends',
  '/comparison': 'Compare locations',
  '/reports': 'Reports & exports',
  '/standards': 'Water standards',
  '/profile': 'Profile & settings',
  '/admin': 'Admin portal',
};

const routeIcons = {
  '/dashboard': LayoutDashboard,
  '/samples/new': Plus,
  '/samples': FlaskConical,
  '/analysis': Activity,
  '/map': MapPin,
  '/trends': TrendingUp,
  '/comparison': Layers,
  '/reports': FileText,
  '/standards': ShieldCheck,
  '/profile': User,
  '/admin': ShieldAlert,
};

const Navbar = ({ onToggleSidebar }) => {
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const [dbHealthy, setDbHealthy] = useState(null);

  useEffect(() => {
    healthAPI
      .check()
      .then((res) => {
        if (res && res.database) {
          setDbHealthy(res.database.connected);
        }
      })
      .catch(() => setDbHealthy(false));
  }, [location.pathname]);

  const currentTitle = routeTitles[location.pathname]
    || (location.pathname.startsWith('/samples/') ? 'Sample details' : 'AquaIndex workspace');
  const RouteIcon = routeIcons[location.pathname] || Activity;

  return (
    <header className="app-header client-header" style={{ position: 'relative' }}>
      {/* Aqua accent line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 5%, rgba(8, 145, 178, 0.65) 35%, rgba(13, 148, 136, 0.72) 65%, transparent 95%)',
        }}
      />

      {/* Left: Mobile Toggle & Futuristic Breadcrumb Island */}
      <div className="header-left client-header-left" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
        <button
          className="mobile-toggle client-menu-toggle"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '9px',
            padding: '0.45rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-main)',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <Menu size={19} />
        </button>

        <div className="header-breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
          <Link
            to="/"
            title="Return to Public Landing Page"
            className="header-home-btn client-home-link"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
              flexShrink: 0,
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <Home size={15} />
          </Link>

          <span style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>/</span>

          {/* Current Route Island Capsule */}
          <div
            className="client-current-route"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.22rem 0.65rem',
              borderRadius: '8px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              minWidth: 0,
            }}
          >
            <RouteIcon size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <span
              className="current"
              style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 600,
                fontSize: '0.88rem',
                color: 'var(--text-main)',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentTitle}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Quick Action, Admin Console Switch, Status Pill, User Widget */}
      <div className="header-right client-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
        {/* Quick Sample Registration Button */}
        <Link
          to="/samples/new"
          className="btn btn-primary btn-sm hide-on-mobile client-new-sample"
          style={{
            padding: '0.32rem 0.75rem',
            fontSize: '0.76rem',
            fontWeight: 600,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            boxShadow: '0 3px 12px rgba(8, 145, 178, 0.22)',
            whiteSpace: 'nowrap',
            textDecoration: 'none',
          }}
          title="Register New Water Sample"
        >
          <Plus size={14} />
          <span>New Sample</span>
        </Link>

        {/* Discrete Admin Portal bridge (Only if user has administrator role) */}
        {isAdmin && (
          <Link
            to="/admin"
            className="btn btn-outline btn-sm hide-on-mobile client-admin-link"
            style={{
              padding: '0.32rem 0.75rem',
              fontSize: '0.74rem',
              whiteSpace: 'nowrap',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              border: '1px solid rgba(8, 145, 178, 0.26)',
              background: 'rgba(8, 145, 178, 0.08)',
              color: '#087e8b',
              fontWeight: 600,
              textDecoration: 'none',
            }}
            title="Switch to Separate Admin Portal"
          >
            <ShieldAlert size={14} />
            <span>Admin Portal →</span>
          </Link>
        )}

        {/* Live System Telemetry Status (No raw ports) */}
        <div
          className="sys-status-badge client-health-pill"
          style={{
            color: dbHealthy === null ? '#64748b' : dbHealthy ? '#17653a' : '#9f2d26',
            background: dbHealthy === null ? '#f5f4f8' : dbHealthy ? '#edf8f1' : '#fff1f0',
            border: dbHealthy === null ? '1px solid #e6e2eb' : dbHealthy ? '1px solid #ccebd7' : '1px solid #f4d0cd',
            padding: '0.3rem 0.65rem',
            fontSize: '0.74rem',
            fontWeight: 600,
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: dbHealthy ? '0 2px 8px rgba(23, 101, 58, 0.06)' : 'none',
          }}
          title={dbHealthy === null ? 'Checking database connection' : dbHealthy ? 'Database connected' : 'Database unavailable'}
        >
          <span
            className="status-dot"
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: dbHealthy === null ? '#a8a2b3' : dbHealthy ? '#27a65a' : '#d24a43',
              boxShadow: dbHealthy === null ? 'none' : dbHealthy ? '0 0 6px #27a65a' : '0 0 6px #d24a43',
            }}
          />
          <Database size={12} />
          <span className="sys-status-text hide-on-mobile">
            {dbHealthy === null ? 'Checking' : dbHealthy ? 'Database online' : 'Database unavailable'}
          </span>
        </div>

        {/* Executive User Profile Capsule */}
        {user && (
          <Link
            to="/profile"
            className="header-user-pill client-user-pill"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.22rem 0.65rem 0.22rem 0.22rem',
              borderRadius: '9999px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(31, 52, 67, 0.08)',
            }}
            title={`Signed in as ${user.name} (${user.role}) - Open User Profile`}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(145deg, #0e9ca8, #087e8b)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.75rem',
                color: '#ffffff',
                boxShadow: '0 2px 8px rgba(8, 126, 139, 0.2)',
                border: '1.5px solid rgba(255, 255, 255, 0.9)',
                flexShrink: 0,
              }}
            >
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="hide-on-mobile" style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                {user.name || 'User'}
              </span>
              <span
                style={{
                  fontSize: '0.64rem',
                  fontWeight: 600,
                  color: isAdmin ? '#6241b5' : '#087e8b',
                  textTransform: 'capitalize',
                }}
              >
                {user.role}
              </span>
            </div>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
