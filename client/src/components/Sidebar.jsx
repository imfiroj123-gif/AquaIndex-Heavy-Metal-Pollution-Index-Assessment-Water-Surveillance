import React from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Droplets,
  Calculator,
  GitCompare,
  MapPin,
  TrendingUp,
  FileSpreadsheet,
  BookOpen,
  User,
  ShieldAlert,
  LogOut,
  FlaskConical,
  X,
} from 'lucide-react';
import AquaIndexMark from './AquaIndexMark';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navSections = [
    {
      title: 'Water Quality Surveillance',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/samples', label: 'Sample registry', icon: Droplets },
        { to: '/samples/new', label: 'Add a sample', icon: PlusCircle },
        { to: '/analysis', label: 'Water analysis', icon: Calculator },
      ],
    },
    {
      title: 'Insights & reports',
      items: [
        { to: '/map', label: 'Hotspot map', icon: MapPin },
        { to: '/trends', label: 'Trends', icon: TrendingUp },
        { to: '/comparison', label: 'Compare locations', icon: GitCompare },
        { to: '/reports', label: 'Reports & exports', icon: FileSpreadsheet },
      ],
    },
    {
      title: 'Reference & account',
      items: [
        { to: '/standards', label: 'Water standards', icon: BookOpen },
        { to: '/profile', label: 'Profile & settings', icon: User },
      ],
    },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`app-sidebar client-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <Link
            to="/"
            onClick={onClose}
            className="sidebar-brand-link"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flex: 1,
              minWidth: 0,
              textDecoration: 'none',
              color: 'inherit',
              cursor: 'pointer',
              userSelect: 'none',
              WebkitTapHighlightColor: 'transparent',
            }}
            title="AquaIndex - Return to Home"
          >
            <div className="brand-icon">
              <AquaIndexMark size={24} />
            </div>
            <div>
              <div className="brand-title">AquaIndex</div>
              <div className="brand-subtitle">Water Surveillance</div>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {user && (
          <div className="client-portal-wrap">
            <div className="client-portal-chip">
              <FlaskConical size={14} />
              <span>WATER QUALITY WORKSPACE</span>
            </div>
          </div>
        )}

        <div className="sidebar-nav">
          {navSections.map((section, idx) => (
            <div key={idx} className="nav-section">
              <div className="nav-section-title">{section.title}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/samples'}
                    onClick={onClose}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {user && (
          <div className="sidebar-footer">
            {/* If logged-in user is an administrator, provide a discrete switch to separate Admin Portal */}
            {isAdmin && (
              <div style={{ marginBottom: '0.75rem' }}>
                <Link
                  to="/admin"
                  onClick={onClose}
                  className="btn btn-outline btn-sm client-admin-shortcut"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    fontSize: '0.74rem',
                    padding: '0.45rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#d9f8f6',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                  title="Switch to Separate Admin Portal"
                >
                  <ShieldAlert size={14} />
                  <span>Switch to Admin Portal →</span>
                </Link>
              </div>
            )}
            <div className="user-mini-card">
              <div
                className="user-avatar"
                style={{
                  background: isAdmin ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                }}
              >
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="user-info">
                <div className="user-name" title={user.name}>{user.name}</div>
                <div className="user-role client-user-role" style={{ color: isAdmin ? '#b9f1e8' : '#d1dce7', fontWeight: isAdmin ? 600 : 400 }}>
                  {user.role}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn-logout client-logout"
                title="Sign out"
                style={{ color: 'var(--text-muted)', padding: '0.4rem', cursor: 'pointer', borderRadius: '6px' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
