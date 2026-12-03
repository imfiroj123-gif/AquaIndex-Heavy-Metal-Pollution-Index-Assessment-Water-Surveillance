import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useNavigate, useLocation, NavLink } from 'react-router-dom';
import {
  ShieldAlert,
  Server,
  Users,
  History,
  BookOpen,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  Zap,
  LayoutDashboard,
  Search,
  Droplets,
  BarChart3,
  UserRound,
  Calculator,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { healthAPI } from '../services/api';
import AquaIndexMark from '../components/AquaIndexMark';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dbHealthy, setDbHealthy] = useState(false);
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [pingMs, setPingMs] = useState(null);
  const [pinging, setPinging] = useState(false);
  const [toolSearch, setToolSearch] = useState('');

  const queryParams = new URLSearchParams(location.search);
  const activeTab = queryParams.get('tab') || 'telemetry';
  const adminToolLinks = [
    { label: 'System overview', to: '/admin?tab=telemetry' },
    { label: 'Users and access', to: '/admin?tab=users' },
    { label: 'Audit history', to: '/admin?tab=audit' },
    { label: 'Sample registry', to: '/samples' },
    { label: 'Water analysis', to: '/analysis' },
    { label: 'Water analytics', to: '/dashboard' },
    { label: 'Water standards', to: '/standards' },
    { label: 'Reports', to: '/reports' },
    { label: 'My profile', to: '/profile' },
  ];
  const matchingTools = toolSearch.trim()
    ? adminToolLinks.filter((tool) => tool.label.toLowerCase().includes(toolSearch.trim().toLowerCase()))
    : [];

  const refreshHealth = useCallback(async () => {
    try {
      const res = await healthAPI.check();
      setHealth(res);
      setDbHealthy(Boolean(res?.database?.connected));
      return res;
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshHealth().catch(() => {
      setHealth(null);
      setDbHealthy(false);
      setHealthLoading(false);
    });
  }, [refreshHealth]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePing = async () => {
    setPinging(true);
    const start = performance.now();
    try {
      await refreshHealth();
      const duration = Math.round(performance.now() - start);
      setPingMs(duration);
    } catch {
      setPingMs(null);
      setDbHealthy(false);
      setHealth(null);
    } finally {
      setPinging(false);
    }
  };

  return (
    <div className="app-container admin-portal" style={{ background: '#f5f4fa' }}>
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          style={{ zIndex: 999 }}
        />
      )}

      {/* DEDICATED ADMIN SIDEBAR */}
      <aside
        className={`app-sidebar admin-sidebar ${sidebarOpen ? 'open' : ''}`}
        style={{
          background: 'linear-gradient(155deg, #5734b5 0%, #452895 52%, #321b70 100%)',
          borderRight: '1px solid rgba(53, 32, 123, 0.35)',
          boxShadow: '8px 0 30px rgba(46, 28, 93, 0.16)',
        }}
      >
        {/* Admin Brand Header */}
        <div
          className="sidebar-brand"
          style={{
            borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
            background: 'rgba(255, 255, 255, 0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flex: 1,
            }}
          >
            <div
              className="brand-icon"
              style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,.24), rgba(255,255,255,.08))',
                border: '1px solid rgba(255,255,255,.28)',
                boxShadow: '0 8px 18px rgba(30, 17, 75, .2)',
              }}
            >
                <AquaIndexMark size={25} style={{ color: '#ffffff' }} />
            </div>
            <div>
              <div className="brand-title" style={{ color: '#f8fafc', fontSize: '1.2rem' }}>
                AquaIndex
              </div>
              <div
                className="admin-workspace-badge"
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  color: '#ddd2ff',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <span>ADMIN PORTAL</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Security Classification Badge */}
        <div style={{ padding: '0.85rem 1rem 0.35rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              fontSize: '0.72rem',
              color: '#f4efff',
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#d5c2ff',
                  boxShadow: '0 0 8px rgba(213, 194, 255, 0.6)',
                }}
              />
              <span>ADMIN WORKSPACE</span>
            </div>
            <span className="admin-workspace-secure">SECURE</span>
          </div>
        </div>

        {/* Switch to the client portal */}
        <div style={{ padding: '0.5rem 1rem 0.75rem' }}>
          <Link
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="btn btn-outline admin-sidebar-client-link"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.55rem 0.85rem',
              borderRadius: '9px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.26)',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
            title="Open the client surveillance portal"
          >
            <LayoutDashboard size={15} />
            <span>Open Client Portal</span>
          </Link>
        </div>

        {/* Admin Navigation Sections */}
        <div className="sidebar-nav" style={{ padding: '0.5rem 0.75rem' }}>
          {/* Section 1: Administrative Control */}
          <div className="nav-section admin-nav-section">
            <div className="nav-section-title" style={{ color: '#64748b', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
              ADMINISTRATION
            </div>

            <Link
              to="/admin?tab=telemetry"
              onClick={() => setSidebarOpen(false)}
              className={`nav-item ${location.pathname === '/admin' && activeTab === 'telemetry' ? 'active' : ''}`}
            >
              <Server size={17} />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/admin?tab=users"
              onClick={() => setSidebarOpen(false)}
              className={`nav-item ${location.pathname === '/admin' && activeTab === 'users' ? 'active' : ''}`}
            >
              <Users size={17} />
              <span>Users &amp; access</span>
            </Link>

            <Link
              to="/admin?tab=audit"
              onClick={() => setSidebarOpen(false)}
              className={`nav-item ${location.pathname === '/admin' && activeTab === 'audit' ? 'active' : ''}`}
            >
              <History size={17} />
              <span>Audit history</span>
            </Link>
          </div>

          <div className="nav-section admin-nav-section">
            <div className="nav-section-title" style={{ color: '#64748b', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
              WATER DATA
            </div>
            <NavLink
              to="/samples"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Droplets size={17} />
              <span>Sample registry</span>
            </NavLink>

            <NavLink
              to="/analysis"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Calculator size={17} />
              <span>Water analysis</span>
            </NavLink>

            <NavLink
              to="/dashboard"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={17} />
              <span>Water analytics</span>
            </NavLink>

            <NavLink
              to="/standards"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <BookOpen size={17} />
              <span>Water standards</span>
            </NavLink>

            <NavLink
              to="/reports"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <FileText size={17} />
              <span>Reports</span>
            </NavLink>
          </div>

          <div className="nav-section admin-nav-section">
            <div className="nav-section-title" style={{ color: '#64748b', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
              ACCOUNT
            </div>
            <NavLink
              to="/profile"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <UserRound size={17} />
              <span>My profile</span>
            </NavLink>
          </div>

        </div>

        {/* Infrastructure Status Card */}
        <div className="admin-health-wrap" style={{ padding: '0.75rem 1rem', marginTop: 'auto' }}>
          <div
            className="admin-health-card"
            style={{
              padding: '0.75rem',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              fontSize: '0.72rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e4dcfb' }}>
              <span>API service</span>
              <span style={{ color: healthLoading ? '#eee9fa' : health ? '#9aebbd' : '#f6c2c2', fontWeight: 600 }}>
                {healthLoading ? 'Checking' : health ? 'Online' : 'Unavailable'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e4dcfb' }}>
              <span>MongoDB</span>
              <span style={{ color: healthLoading ? '#eee9fa' : dbHealthy ? '#9aebbd' : '#f6c2c2', fontWeight: 600 }}>
                {healthLoading ? 'Checking' : dbHealthy ? 'Connected' : health ? 'Offline' : 'Unavailable'}
              </span>
            </div>
          </div>
        </div>

        {/* Admin Footer & Logout */}
        <div
          className="sidebar-footer"
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            background: 'rgba(255, 255, 255, 0.04)',
          }}
        >
          <div className="user-mini-card admin-user-card">
            <div
              className="user-avatar"
              style={{
                background: 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="user-info">
              <div className="user-name" title={user?.name} style={{ color: '#f8fafc', fontWeight: 600 }}>
                {user?.name || 'Administrator'}
              </div>
              <div
                className="user-role"
                style={{
                  color: '#e4dcfb',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                ADMIN ACCESS
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-logout admin-logout"
              title="Sign out of Admin Portal"
              style={{ color: '#94a3b8', padding: '0.4rem', cursor: 'pointer', borderRadius: '6px' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* DEDICATED ADMIN MAIN CONTENT */}
      <div className="app-main">
        {/* Admin Header */}
        <header
          className="app-header admin-header"
          style={{
            background: 'rgba(255, 255, 255, 0.96)',
            borderBottom: '1px solid #e8e4f0',
            position: 'relative',
          }}
        >
          {/* Top Ambient Glow Line */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent 5%, rgba(113, 78, 195, 0.7) 35%, rgba(157, 125, 225, 0.7) 65%, transparent 95%)',
            }}
          />

          <div className="header-left admin-header-left" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button
              className="mobile-toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
              style={{
                background: '#ffffff',
                border: '1px solid #e5e0ed',
                borderRadius: '8px',
                padding: '0.45rem',
                color: '#564790',
                cursor: 'pointer',
              }}
            >
              <Menu size={19} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div
                className="admin-header-label"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '8px',
                  background: '#f4f0fb',
                  border: '1px solid #e8e0f6',
                }}
              >
                <ShieldAlert size={15} style={{ color: '#6544bd' }} />
                <span
                  style={{
                    fontFamily: 'Outfit, sans-serif',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    color: '#302747',
                  }}
                >
                  Admin Workspace
                </span>
              </div>
            </div>
          </div>

          <div className="admin-quick-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search admin tools"
              placeholder="Search admin tools..."
              value={toolSearch}
              onChange={(event) => setToolSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && matchingTools[0]) {
                  navigate(matchingTools[0].to);
                  setToolSearch('');
                }
                if (event.key === 'Escape') setToolSearch('');
              }}
            />
            {toolSearch.trim() && (
              <div className="admin-search-results" role="listbox" aria-label="Admin tool results">
                {matchingTools.length ? matchingTools.map((tool) => (
                  <Link
                    key={tool.to}
                    to={tool.to}
                    role="option"
                    aria-selected="false"
                    onClick={() => setToolSearch('')}
                  >
                    {tool.label}
                  </Link>
                )) : <span className="admin-search-empty">No matching admin tools</span>}
              </div>
            )}
          </div>

          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {/* Quick Ping Test */}
            <button
              type="button"
              onClick={handlePing}
              disabled={pinging}
              className="btn btn-secondary btn-sm hide-on-mobile"
              style={{
                fontSize: '0.75rem',
                padding: '0.35rem 0.65rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                borderRadius: '8px',
              }}
              title="Ping backend API roundtrip latency"
            >
              <Zap size={13} style={{ color: '#06b6d4' }} />
              <span>{pinging ? 'Pinging...' : pingMs ? `${pingMs}ms` : 'Ping API'}</span>
            </button>

            {/* DB Health Pill */}
            <div
              className="hide-on-mobile admin-health-pill"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.32rem 0.7rem',
                borderRadius: '9999px',
                background: healthLoading ? '#f5f3f8' : dbHealthy ? '#edf8f1' : '#fff1f0',
                border: `1px solid ${healthLoading ? '#e5e0ed' : dbHealthy ? '#ccebd7' : '#f4d0cd'}`,
                fontSize: '0.75rem',
                fontWeight: 600,
                color: healthLoading ? '#777286' : dbHealthy ? '#17653a' : '#9f2d26',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: healthLoading ? '#a8a2b3' : dbHealthy ? '#27a65a' : '#d24a43',
                  boxShadow: healthLoading ? 'none' : dbHealthy ? '0 0 6px #27a65a' : '0 0 6px #d24a43',
                }}
              />
              <span>
                {healthLoading ? 'Checking database' : dbHealthy ? 'Database online' : health ? 'Database offline' : 'Database unavailable'}
              </span>
            </div>

            {/* Return to the client portal */}
            <Link
              to="/dashboard"
              className="btn btn-primary btn-sm admin-client-link"
              style={{
                padding: '0.35rem 0.75rem',
                fontSize: '0.76rem',
                fontWeight: 600,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                boxShadow: '0 2px 10px rgba(91, 56, 186, 0.2)',
                textDecoration: 'none',
              }}
              title="Switch back to Client Surveillance Dashboard"
            >
              <LayoutDashboard size={14} />
              <span className="hide-on-mobile">Client Portal</span>
              <ArrowLeft size={13} style={{ transform: 'rotate(180deg)' }} />
            </Link>

            {/* User Mini Avatar */}
            <Link
              to="/profile"
              className="admin-header-profile"
              style={{
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
              title="Admin Profile"
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#f0ebfb',
                  border: '1px solid #ddd2f3',
                  color: '#5d3db3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <span className="hide-on-mobile admin-header-user-name">{user?.name || 'Administrator'}</span>
            </Link>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="page-container admin-page-container" style={{ padding: '1.5rem', maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
          <div className="route-motion" key={`${location.pathname}${location.search}`}>
            <Outlet context={{ health, refreshHealth, user }} />
          </div>
        </main>

        {/* Dedicated Admin Portal Footer */}
        <footer
          className="admin-footer"
          style={{
            marginTop: 'auto',
            borderTop: '1px solid #e8e4f0',
            background: '#ffffff',
            padding: '1.2rem 2rem',
            color: '#716d7f',
            fontSize: '0.78rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AquaIndexMark size={17} style={{ color: '#6544bd' }} />
            <span>AquaIndex Admin · Secure system management</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/standards" style={{ color: '#6141b5', textDecoration: 'none' }}>
              Reference Standards
            </Link>
            <span>•</span>
            <Link to="/dashboard" style={{ color: '#6141b5', textDecoration: 'none', fontWeight: 600 }}>
              Open Client Portal →
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
