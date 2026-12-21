import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  Building2,
  Search,
  Eye,
  Check,
  X,
  UserCheck,
  UserX,
  Download,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { certificateService } from '../../services/certificateService';
import { institutionService } from '../../services/institutionService';
import { authService } from '../../services/authService';
import StatCard from '../../components/dashboard/StatCard';
import ActivityTimeline from '../../components/dashboard/ActivityTimeline';
import StatusBadge from '../../components/common/StatusBadge';
import CertificateDetailModal from '../../components/certificates/CertificateDetailModal';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [refreshTick, setRefreshTick] = useState(0);
  const [search, setSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedCert, setSelectedCert] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const certificates = useMemo(() => {
    void refreshTick;
    return certificateService.getAll();
  }, [refreshTick]);

  const users = useMemo(() => {
    void refreshTick;
    return authService.getAllUsers();
  }, [refreshTick]);

  const institutions = useMemo(() => {
    void refreshTick;
    return institutionService.getAll();
  }, [refreshTick]);

  const activities = useMemo(() => {
    void refreshTick;
    return certificateService.getActivities();
  }, [refreshTick]);

  const stats = useMemo(() => {
    return {
      total: certificates.length,
      verified: certificates.filter((c) => c.status === 'VERIFIED').length,
      pending: certificates.filter((c) => c.status === 'PENDING').length,
      rejected: certificates.filter((c) => c.status === 'REJECTED').length,
      users: users.length,
      institutions: institutions.length,
    };
  }, [certificates, users, institutions]);

  const categoryChartData = useMemo(() => {
    const map = {};
    certificates.forEach((c) => {
      map[c.category] = (map[c.category] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({
      name: name.split(' ')[0],
      fullName: name,
      count,
    }));
  }, [certificates]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const matchQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.studentName.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.institution.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [certificates, search, statusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.organization || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleExportCsv = () => {
    const headers = ['Certificate ID', 'Student Name', 'Title', 'Institution', 'Issue Date', 'Status'];
    const rows = filteredRequests.map((c) => [
      c.id,
      c.studentName,
      c.title,
      c.institution,
      c.issueDate,
      c.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `certiverify-audit-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({ title: 'Audit CSV exported', message: `Exported ${filteredRequests.length} records.`, type: 'success' });
  };

  const handleApprove = (cert) => {
    certificateService.approveCertificate(cert.id, user?.name || 'Admin');
    showToast({
      title: 'Certificate Verified',
      message: `${cert.id} is now VERIFIED across the platform.`,
      type: 'success',
    });
    setRefreshTick((t) => t + 1);
  };

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    certificateService.rejectCertificate(rejectTarget.id, rejectReason, user?.name || 'Admin');
    showToast({
      title: 'Certificate Rejected',
      message: `${rejectTarget.id} marked as REJECTED.`,
      type: 'warning',
    });
    setRejectTarget(null);
    setRejectReason('');
    setRefreshTick((t) => t + 1);
  };

  const handleToggleUserStatus = (targetUser) => {
    if (targetUser.id === user?.id) {
      showToast({ title: 'Action Blocked', message: 'You cannot suspend your own active admin session.', type: 'error' });
      return;
    }
    authService.toggleUserStatus(targetUser.id);
    showToast({
      title: 'User Status Updated',
      message: `${targetUser.name} is now ${targetUser.status === 'Active' ? 'Suspended' : 'Active'}.`,
      type: 'info',
    });
    setRefreshTick((t) => t + 1);
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Admin Verification Console</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            Review submitted credentials, manage demo users, and monitor platform trust metrics.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={16} />
            Export CSV
          </button>
          <Link to="/institutions" className="btn btn-primary">
            <Building2 size={17} />
            Manage Institutions
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 14 }}>
        <StatCard label="Total Certificates" value={stats.total} icon={Award} tone="royal" />
        <StatCard label="Verified" value={stats.verified} icon={CheckCircle2} tone="success" />
        <StatCard label="Pending Requests" value={stats.pending} icon={Clock} tone="warning" />
        <StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="error" />
        <StatCard label="Registered Users" value={stats.users} icon={Users} tone="navy" />
        <StatCard label="Institutions" value={stats.institutions} icon={Building2} tone="royal" />
      </div>

      {/* Verification Requests Table */}
      <div className="card" style={{ padding: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Verification Requests &amp; Registry</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Approve or reject uploaded certificates. Changes immediately sync to LocalStorage and the public portal.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="form-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, holder, title..."
                style={{ paddingLeft: 34, width: 220 }}
              />
            </div>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter verification requests"
              style={{ width: 155 }}
            >
              <option value="ALL">All Requests</option>
              <option value="PENDING">Pending Only</option>
              <option value="VERIFIED">Verified Only</option>
              <option value="REJECTED">Rejected Only</option>
            </select>
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <EmptyState title="No matching requests" description="Adjust your search or status filter." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Holder</th>
                  <th>Title</th>
                  <th>Institution</th>
                  <th>Issued</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Review Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((cert) => (
                  <tr key={cert.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{cert.id}</td>
                    <td>{cert.studentName}</td>
                    <td style={{ fontWeight: 600 }}>{cert.title}</td>
                    <td>{cert.institution}</td>
                    <td>{formatDate(cert.issueDate)}</td>
                    <td><StatusBadge status={cert.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedCert(cert)}
                          title="Inspect Document"
                        >
                          <Eye size={14} />
                          View
                        </button>
                        {cert.status !== 'VERIFIED' && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => handleApprove(cert)}
                            title="Approve Certificate"
                          >
                            <Check size={14} />
                            Approve
                          </button>
                        )}
                        {cert.status !== 'REJECTED' && (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => {
                              setRejectTarget(cert);
                              setRejectReason('');
                            }}
                            title="Reject Certificate"
                          >
                            <X size={14} />
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Analytics + Activity Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>Credentials by Category</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Volume across credential categories.
          </p>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>Recent Audit Activity</h2>
          <ActivityTimeline activities={activities} limit={5} />
        </div>
      </div>

      {/* Demo Users Management */}
      <div className="card" style={{ padding: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Demo User Directory</h2>
          <input
            type="text"
            className="form-input"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Filter users by name or email..."
            aria-label="Filter users"
            style={{ width: 240 }}
          />
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Organization</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="mono">{u.id}</td>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge badge-info">{u.role.toUpperCase()}</span>
                  </td>
                  <td>{u.organization}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleToggleUserStatus(u)}
                    >
                      {u.status === 'Active' ? <UserX size={14} /> : <UserCheck size={14} />}
                      {u.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Reject Certificate">
          <div className="modal-panel" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Reject Certificate {rejectTarget.id}</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>
              Provide a clear reason for rejecting <strong>{rejectTarget.title}</strong>.
            </p>
            <form onSubmit={handleRejectSubmit} style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <textarea
                rows={3}
                className="form-textarea"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Missing official registrar signature or unreadable seal."
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setRejectTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger">
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CertificateDetailModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </div>
  );
}
