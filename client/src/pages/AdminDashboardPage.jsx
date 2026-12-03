import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams, useOutletContext } from 'react-router-dom';
import {
  ShieldAlert,
  Database,
  Activity,
  History,
  RefreshCw,
  Server,
  CheckCircle2,
  AlertTriangle,
  Users,
  Cpu,
  Layers,
  Droplets,
  Calculator,
  BookOpen,
  Search,
  Filter,
  UserRound,
} from 'lucide-react';
import { auditAPI, standardsAPI, authAPI } from '../services/api';
import { formatDate } from '../utils/formatters';
import LoadingSkeleton from '../components/LoadingSkeleton';

const AdminDashboardPage = () => {
  const { health, refreshHealth, user } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = ['telemetry', 'users', 'audit'].includes(requestedTab) ? requestedTab : 'telemetry';

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  const activeView = {
    telemetry: {
      title: 'System overview',
      description: 'Check the services and data stores that power AquaIndex.',
    },
    users: {
      title: 'Users & access',
      description: 'Find accounts and manage their access levels.',
    },
    audit: {
      title: 'Audit history',
      description: 'Review account, sample, and standards activity.',
    },
  }[activeTab] || {
    title: 'System overview',
    description: 'Check the services and data stores that power AquaIndex.',
  };

  const [logs, setLogs] = useState([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [users, setUsers] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [userSearch, setUserSearch] = useState('');
  const [debouncedUserSearch, setDebouncedUserSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (userSearch.trim() === debouncedUserSearch) return undefined;
    const timeoutId = setTimeout(() => {
      setDebouncedUserSearch(userSearch.trim());
      setUserPage(1);
    }, 250);
    return () => clearTimeout(timeoutId);
  }, [userSearch, debouncedUserSearch]);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setActionError('');
    try {
      if (activeTab === 'audit') {
        const lRes = await auditAPI.getLogs({ page, limit: 15, action: auditActionFilter || undefined });
        setLogs(lRes.data || []);
        setTotalLogs(lRes.total || 0);
      } else if (activeTab === 'users') {
        const uRes = await authAPI.getUsers({
          page: userPage,
          limit: 25,
          search: debouncedUserSearch || undefined,
        });
        setUsers(uRes.data || []);
        setUsersTotal(uRes.total || 0);
        setUsersTotalPages(Math.max(1, uRes.totalPages || 1));
      }
    } catch (err) {
      setActionError(err.message || `Failed to fetch admin ${activeTab} data.`);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, auditActionFilter, userPage, debouncedUserSearch]);

  useEffect(() => {
    if (activeTab === 'telemetry') return undefined;
    fetchAdminData();
    return undefined;
  }, [activeTab, fetchAdminData]);

  const handleRefresh = async () => {
    if (activeTab !== 'telemetry') {
      await fetchAdminData();
      return;
    }

    try {
      await refreshHealth();
      setActionError('');
    } catch (err) {
      setActionError(err.message || 'Failed to refresh backend telemetry.');
    }
  };

  const handleRestoreStandards = async () => {
    if (!window.confirm('Reset all reference standards to official WHO (4th Ed) & BIS (IS 10500:2012) defaults?')) return;
    try {
      const res = await standardsAPI.resetDefaults();
      if (res.success) {
        setActionSuccess('Official reference standards restored successfully.');
      }
    } catch (err) {
      setActionError(err.message || 'Failed to restore standards.');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await authAPI.updateUserRole(userId, newRole);
      if (res.success) {
        setActionSuccess(`User role updated to ${newRole}.`);
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
        setTimeout(() => setActionSuccess(''), 3000);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to update user role.');
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Top Banner with Workflow Navigation Switcher */}
      <div className="admin-top-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6948c1 0%, #4f2e9e 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 15px rgba(91, 56, 186, 0.2)',
            }}
          >
            <ShieldAlert size={26} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, fontFamily: 'Outfit', margin: 0 }}>
                {activeView.title}
              </h1>
              <span
                className={`admin-status-pill ${health?.database?.connected ? 'is-online' : health ? 'is-offline' : 'is-unknown'}`}
                style={{
                  background: health?.database?.connected ? 'rgba(16, 185, 129, 0.12)' : health ? 'rgba(239, 68, 68, 0.1)' : 'rgba(100, 116, 139, 0.12)',
                  color: health?.database?.connected ? '#047857' : health ? '#b42318' : '#526779',
                  border: `1px solid ${health?.database?.connected ? 'rgba(16, 185, 129, 0.28)' : health ? 'rgba(239, 68, 68, 0.24)' : 'rgba(100, 116, 139, 0.22)'}`,
                }}
              >
                {health?.database?.connected ? 'System online' : health ? 'Database offline' : 'Status unavailable'}
              </span>
            </div>
            <p className="admin-view-description">
              {activeView.description}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh the active admin view"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RefreshCw size={14} /> Refresh
          </button>

        </div>
      </div>

      {actionSuccess && (
        <div
          className="admin-alert admin-alert-success"
          style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: 'var(--status-low)',
            padding: '0.85rem 1.25rem',
            borderRadius: '12px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontSize: '0.9rem',
          }}
        >
          <CheckCircle2 size={18} /> {actionSuccess}
        </div>
      )}

      {actionError && (
        <div
          className="admin-alert admin-alert-error"
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: 'var(--status-critical)',
            padding: '0.85rem 1.25rem',
            borderRadius: '12px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontSize: '0.9rem',
          }}
        >
          <AlertTriangle size={18} /> {actionError}
        </div>
      )}

      {/* System metrics are shown only on the overview tab. */}
      {activeTab === 'telemetry' && (
      <div
        className="admin-metrics-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <div className="card" style={{ padding: '1.1rem', background: 'rgba(18, 26, 47, 0.85)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
            <span>Database</span>
            <Database size={16} style={{ color: '#5b38ba' }} />
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: health?.database?.connected ? 'var(--status-low)' : 'var(--status-critical)' }}>
            {health
              ? health.database?.connected ? 'CONNECTED' : 'DISCONNECTED'
              : 'UNAVAILABLE'}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
            DB: <strong>{health?.database?.dbName || '—'}</strong>
          </div>
        </div>

        <div className="card" style={{ padding: '1.1rem', background: 'rgba(18, 26, 47, 0.85)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
            <span>Server uptime</span>
            <Activity size={16} style={{ color: '#187c6d' }} />
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'JetBrains Mono' }}>
            {typeof health?.uptimeSeconds === 'number' ? `${health.uptimeSeconds}s` : '—'}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
            Node: <strong>{health?.nodeVersion || '—'}</strong>
          </div>
        </div>

        <Link to="/samples" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ padding: '1.1rem', background: 'rgba(18, 26, 47, 0.85)', cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              <span>Water Samples</span>
              <Droplets size={16} style={{ color: '#5b38ba' }} />
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#7dd3fc' }}>
              {health?.collections?.samples ?? '—'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              Samples in the registry
            </div>
          </div>
        </Link>

        <Link to="/analysis" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ padding: '1.1rem', background: 'rgba(18, 26, 47, 0.85)', cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              <span>Assessments</span>
              <Calculator size={16} style={{ color: '#7250bc' }} />
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#d8b4fe' }}>
              {health?.collections?.assessments ?? '—'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              Saved water-quality assessments
            </div>
          </div>
        </Link>

        <Link to="/standards" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ padding: '1.1rem', background: 'rgba(18, 26, 47, 0.85)', cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              <span>Reference Standards</span>
              <BookOpen size={16} style={{ color: '#9a5c00' }} />
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fbbf24' }}>
              {health?.collections?.standards ?? '—'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              WHO & BIS parameters
            </div>
          </div>
        </Link>

        <div className="card" style={{ padding: '1.1rem', background: 'rgba(18, 26, 47, 0.85)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
            <span>Users / audit events</span>
            <Users size={16} style={{ color: '#187c4c' }} />
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#6ee7b7' }}>
            {health?.collections?.users ?? usersTotal} / {health?.collections?.auditLogs ?? totalLogs}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
            Accounts & audit events
          </div>
        </div>
      </div>
      )}

      {/* Main Tabbed Management Workspace */}
      <div
        className="admin-tabs"
        style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid rgba(148, 163, 184, 0.15)',
          marginBottom: '1.5rem',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          WebkitOverflowScrolling: 'touch',
          paddingBottom: '2px',
        }}
      >
        <button
          className={`admin-tab ${activeTab === 'telemetry' ? 'active' : ''}`}
          type="button"
          onClick={() => handleTabChange('telemetry')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'telemetry' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'telemetry' ? 'var(--primary)' : 'var(--text-subtle)',
            fontWeight: activeTab === 'telemetry' ? 700 : 500,
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.2s',
          }}
        >
          <Server size={16} /> Overview
        </button>

        <button
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          type="button"
          onClick={() => handleTabChange('users')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'users' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-subtle)',
            fontWeight: activeTab === 'users' ? 700 : 500,
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.2s',
          }}
        >
          <Users size={16} /> Users &amp; roles ({health?.collections?.users ?? usersTotal})
        </button>

        <button
          className={`admin-tab ${activeTab === 'audit' ? 'active' : ''}`}
          type="button"
          onClick={() => handleTabChange('audit')}
          style={{
            padding: '0.75rem 1.25rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'audit' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'audit' ? 'var(--primary)' : 'var(--text-subtle)',
            fontWeight: activeTab === 'audit' ? 700 : 500,
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.2s',
          }}
        >
          <History size={16} /> Audit log ({health?.collections?.auditLogs ?? totalLogs})
        </button>
      </div>

      {/* TAB 1: TELEMETRY & INFRASTRUCTURE */}
      {activeTab === 'telemetry' && (
        <div className="admin-overview-layout">
          <div className="admin-overview-main dashboard-charts-grid">
          {/* Server Architecture Card */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem', borderBottom: '1px solid rgba(148, 163, 184, 0.1)', paddingBottom: '0.75rem' }}>
              <Cpu size={18} style={{ color: '#5b38ba' }} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Application services</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>API service</span>
                <span style={{ color: 'var(--status-low)', fontWeight: 600 }}>{health ? 'Online' : 'Unavailable'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Runtime version</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-main)' }}>{health?.nodeVersion || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Environment</span>
                <span style={{ textTransform: 'uppercase', color: 'var(--status-low)', fontWeight: 600 }}>{health?.environment || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Memory in use</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-main)' }}>
                  {health?.memory ? `${health.memory.heapUsedMb} MB of ${health.memory.heapTotalMb} MB` : '—'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Total process memory</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-main)' }}>
                  {health?.memory ? `${health.memory.rssMb} MB` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* MongoDB Cluster Card */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem', borderBottom: '1px solid rgba(148, 163, 184, 0.1)', paddingBottom: '0.75rem' }}>
              <Database size={18} style={{ color: '#187c6d' }} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Database status</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Connection</span>
                <span style={{ color: health?.database?.connected ? 'var(--status-low)' : 'var(--status-critical)', fontWeight: 700 }}>
                  {health ? health.database?.connected ? 'Connected' : 'Disconnected' : 'Unavailable'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Database name</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-main)' }}>{health?.database?.dbName || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Tracked data groups</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--text-main)' }}>
                  {health?.collections ? Object.keys(health.collections).length : '—'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Water samples</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--primary)' }}>{health?.collections?.samples ?? '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed rgba(148, 163, 184, 0.1)', paddingBottom: '0.4rem' }}>
                <span style={{ color: 'var(--text-subtle)' }}>Audit events</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--primary)' }}>{health?.collections?.auditLogs ?? '—'}</span>
              </div>
            </div>
          </div>

          {/* Common administrator tasks */}
          <div className="card" style={{ padding: '1.5rem', gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem', borderBottom: '1px solid rgba(148, 163, 184, 0.1)', paddingBottom: '0.75rem' }}>
              <Layers size={18} style={{ color: '#7250bc' }} />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Administrator tasks</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '1rem' }}>
              <Link to="/admin?tab=users" className="card admin-task-card" style={{ padding: '1.1rem', textDecoration: 'none' }}>
                <div className="admin-task-title">Manage user access</div>
                <div className="admin-task-description">Search accounts and assign administrator, analyst, or viewer access.</div>
              </Link>

              <Link to="/admin?tab=audit" className="card admin-task-card" style={{ padding: '1.1rem', textDecoration: 'none' }}>
                <div className="admin-task-title">Review activity</div>
                <div className="admin-task-description">See when users sign in, update roles, and change records.</div>
              </Link>

              <Link to="/standards" className="card admin-task-card" style={{ padding: '1.1rem', textDecoration: 'none' }}>
                <div className="admin-task-title">Manage water standards</div>
                <div className="admin-task-description">Review or restore WHO and BIS reference limits.</div>
              </Link>

              <Link to="/samples" className="card admin-task-card" style={{ padding: '1.1rem', textDecoration: 'none' }}>
                <div className="admin-task-title">Open sample registry</div>
                <div className="admin-task-description">Browse and maintain water sample records.</div>
              </Link>

              <Link to="/dashboard" className="card admin-task-card" style={{ padding: '1.1rem', textDecoration: 'none' }}>
                <div className="admin-task-title">View water analytics</div>
                <div className="admin-task-description">Explore contamination trends and summary charts.</div>
              </Link>
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(148, 163, 184, 0.1)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary btn-sm" onClick={handleRestoreStandards}>
                <RefreshCw size={14} /> Restore Default WHO & BIS Reference Standards
              </button>
            </div>
          </div>
        </div>

          <aside className="admin-profile-card">
            <div className="admin-profile-card-heading">
              <span>Administrator profile</span>
              <UserRound size={17} />
            </div>
            <div className="admin-profile-identity">
              <div className="admin-profile-avatar">
                {(user?.name || 'A').trim().charAt(0).toUpperCase()}
              </div>
              <h2>{user?.name || 'Administrator'}</h2>
              <p>{user?.email || 'Admin account'}</p>
              <span className="admin-profile-role">{user?.role || 'Administrator'}</span>
            </div>
            <div className="admin-profile-stats">
              <div className="admin-profile-stat">
                <strong>{health?.collections?.users ?? '—'}</strong>
                <span>Users</span>
              </div>
              <div className="admin-profile-stat">
                <strong>{health?.collections?.samples ?? '—'}</strong>
                <span>Samples</span>
              </div>
              <div className="admin-profile-stat">
                <strong>{health?.collections?.auditLogs ?? '—'}</strong>
                <span>Audit events</span>
              </div>
            </div>
            <Link to="/profile" className="admin-profile-action">
              View profile
            </Link>
            <Link to="/admin?tab=users" className="admin-profile-secondary-action">
              Manage user access
            </Link>
          </aside>
        </div>
      )}

      {/* TAB 2: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div className="card-title">
              <Users size={18} style={{ color: '#5b38ba' }} />
              <span>User accounts</span>
            </div>

            <div style={{ position: 'relative', width: '260px' }}>
              <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '2rem', height: '34px', fontSize: '0.8rem' }}
                placeholder="Search name, email, username, or role..."
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                }}
              />
            </div>
          </div>

          <div style={{ margin: '-0.4rem 0 0.9rem', color: 'var(--text-subtle)', fontSize: '0.78rem' }}>
            {usersTotal} account{usersTotal === 1 ? '' : 's'} · 25 per page
          </div>

          {loading ? (
            <div style={{ padding: '1.5rem' }}>
              <LoadingSkeleton height="40px" count={5} />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Change role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No user accounts matched this search.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <strong style={{ color: '#f8fafc' }}>{u.name}</strong>
                        </td>
                        <td>
                          <code style={{ background: 'rgba(148, 163, 184, 0.1)', padding: '0.2rem 0.4rem', borderRadius: '4px', color: 'var(--primary)', fontSize: '0.78rem' }}>
                            {u.username || '—'}
                          </code>
                        </td>
                        <td style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>{u.email}</td>
                        <td>
                          <span
                            style={{
                              padding: '0.25rem 0.6rem',
                              borderRadius: '9999px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              background:
                                u.role === 'admin'
                                  ? 'rgba(6, 182, 212, 0.15)'
                                  : u.role === 'analyst'
                                  ? 'rgba(20, 184, 166, 0.15)'
                                  : 'rgba(148, 163, 184, 0.15)',
                              color:
                                u.role === 'admin'
                                  ? 'var(--primary)'
                                  : u.role === 'analyst'
                                  ? 'var(--status-low)'
                                  : 'var(--text-subtle)',
                              border: `1px solid ${
                                u.role === 'admin'
                                  ? 'rgba(6, 182, 212, 0.3)'
                                  : u.role === 'analyst'
                                  ? 'rgba(20, 184, 166, 0.3)'
                                  : 'rgba(148, 163, 184, 0.3)'
                              }`,
                            }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td style={{ color: '#64748b', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                          {formatDate(u.createdAt)}
                        </td>
                        <td>
                          <select
                            className="form-select"
                            style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.78rem', height: '32px' }}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          >
                            <option value="admin">Administrator</option>
                            <option value="analyst">Analyst</option>
                            <option value="viewer">Viewer</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {!loading && usersTotalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                padding: '1rem 0 0',
                borderTop: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <span style={{ color: 'var(--text-subtle)', fontSize: '0.82rem' }}>
                Page {userPage} of {usersTotalPages}
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setUserPage((current) => Math.max(1, current - 1))}
                  disabled={userPage <= 1}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setUserPage((current) => Math.min(usersTotalPages, current + 1))}
                  disabled={userPage >= usersTotalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AUDIT TRAILS */}
      {activeTab === 'audit' && (
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div className="card-title">
              <History size={18} style={{ color: '#7250bc' }} />
              <span>Recent activity</span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Filter size={15} style={{ color: '#64748b' }} />
              <select
                className="form-select"
                style={{ width: 'auto', height: '34px', fontSize: '0.8rem' }}
                value={auditActionFilter}
                onChange={(e) => {
                  setAuditActionFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Security Events</option>
                <option value="SAMPLE_CREATE">Sample Creations</option>
                <option value="SAMPLE_UPDATE">Sample Updates</option>
                <option value="USER_LOGIN">User Logins</option>
                <option value="UPDATE_USER_ROLE">Role Changes</option>
                <option value="STANDARDS_UPDATE">Standards Updates</option>
                <option value="ASSESSMENT_CALCULATE">Calculations</option>
              </select>
              <span className="badge badge-neutral">Page {page}</span>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '1.5rem' }}>
              <LoadingSkeleton height="40px" count={6} />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Target Entity</th>
                    <th>Operator</th>
                    <th>Origin IP</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No audit events recorded for the selected filter.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log._id}>
                        <td style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                          {formatDate(log.timestamp)}
                        </td>
                        <td>
                          <span
                            className="badge badge-neutral"
                            style={{ fontFamily: 'JetBrains Mono', fontSize: '0.72rem' }}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color: '#f8fafc' }}>{log.entityType}</strong>
                        </td>
                        <td>
                          {log.userId?.name ? (
                            <span>
                              {log.userId.name} ({log.userId.role})
                            </span>
                          ) : (
                            <span style={{ color: '#64748b' }}>System / Automated</span>
                          )}
                        </td>
                        <td style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: '#64748b' }}>
                          {log.ipAddress || '127.0.0.1'}
                        </td>
                        <td
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-subtle)',
                            maxWidth: '300px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {JSON.stringify(log.details || {})}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {totalLogs > 15 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '1rem 1.5rem',
                borderTop: '1px solid rgba(148, 163, 184, 0.1)',
              }}
            >
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                Page {page} of {Math.ceil(totalLogs / 15)}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= Math.ceil(totalLogs / 15)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
