import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  XCircle,
  UploadCloud,
  Search,
  Eye,
  Download,
  ArrowRight,
  Copy,
  RefreshCw,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { certificateService } from '../../services/certificateService';
import StatCard from '../../components/dashboard/StatCard';
import ActivityTimeline from '../../components/dashboard/ActivityTimeline';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import CertificateDetailModal from '../../components/certificates/CertificateDetailModal';
import { formatDate } from '../../utils/formatters';
import { downloadDemoCertificate } from '../../utils/certificateGenerator';

const STATUS_COLORS = {
  Verified: '#16A34A',
  Pending: '#F59E0B',
  Rejected: '#DC2626',
};

export default function UserDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedCert, setSelectedCert] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const certificates = useMemo(
    () => certificateService.getByUser(user?.id),
    [user?.id, refreshTick]
  );
  const activities = useMemo(() => {
    const all = certificateService.getActivities();
    const userCertIds = new Set(certificates.map((c) => c.id));
    const userActivities = all.filter((a) => !a.certificateId || userCertIds.has(a.certificateId));
    return userActivities.length > 0 ? userActivities : all;
  }, [certificates, refreshTick]);

  const stats = useMemo(() => {
    const total = certificates.length;
    const verified = certificates.filter((c) => c.status === 'VERIFIED').length;
    const pending = certificates.filter((c) => c.status === 'PENDING').length;
    const rejected = certificates.filter((c) => c.status === 'REJECTED').length;
    const verifiedRate = total > 0 ? Math.round((verified / total) * 100) : 0;
    return { total, verified, pending, rejected, verifiedRate };
  }, [certificates]);

  const handleCopyVerifyLink = async (certId) => {
    const url = `${window.location.origin}/verify?id=${encodeURIComponent(certId)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast({ title: 'Link copied', message: `Verification URL for ${certId} copied.`, type: 'success' });
    } catch {
      showToast({ title: 'Verification URL', message: url, type: 'info' });
    }
  };

  const chartData = [
    { name: 'Verified', value: stats.verified },
    { name: 'Pending', value: stats.pending },
    { name: 'Rejected', value: stats.rejected },
  ].filter((d) => d.value > 0);

  const filtered = useMemo(() => {
    return certificates.filter((c) => {
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.institution.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [certificates, search, statusFilter]);

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome Header & Quick Actions */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
            Track your digital credentials, verification status, and recent lookups.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setRefreshTick((t) => t + 1)}
            title="Refresh dashboard data"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <Link to="/verify" className="btn btn-secondary">
            Verify ID
          </Link>
          <Link to="/upload" className="btn btn-primary">
            <UploadCloud size={17} />
            Upload Certificate
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
        <StatCard label="Total Certificates" value={stats.total} icon={Award} tone="royal" subtext="In your repository" />
        <StatCard
          label="Verified"
          value={stats.verified}
          icon={CheckCircle2}
          tone="success"
          subtext={`${stats.verifiedRate}% verified rate`}
        />
        <StatCard label="Pending Review" value={stats.pending} icon={Clock} tone="warning" subtext="Awaiting admin approval" />
        <StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="error" subtext="Requires attention" />
      </div>

      {/* Chart + Activity Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {/* Status Chart */}
        <div className="card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>Certificate Status Breakdown</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>
            Live distribution across your submitted credentials.
          </p>
          {chartData.length > 0 ? (
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Upload your first certificate to view analytics.
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Verification Activity</h2>
            <Link to="/verify" style={{ fontSize: '0.82rem', color: 'var(--color-royal)', fontWeight: 600 }}>
              Open Portal
            </Link>
          </div>
          <ActivityTimeline activities={activities} limit={5} />
        </div>
      </div>

      {/* Recent Certificates Table */}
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
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Recent Certificates</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Quickly search, filter, or inspect your credentials.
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
                placeholder="Search title or ID..."
                style={{ paddingLeft: 34, width: 220 }}
              />
            </div>

            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              style={{ width: 150 }}
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching certificates"
            description="Try clearing your filters or upload a new digital certificate."
            action={
              <Link to="/upload" className="btn btn-primary btn-sm">
                Upload Certificate
              </Link>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Title</th>
                  <th>Institution</th>
                  <th>Issue Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 6).map((cert) => (
                  <tr key={cert.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {cert.id}
                    </td>
                    <td style={{ fontWeight: 600 }}>{cert.title}</td>
                    <td>{cert.institution}</td>
                    <td>{formatDate(cert.issueDate)}</td>
                    <td>
                      <StatusBadge status={cert.status} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelectedCert(cert)}
                          title="View Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleCopyVerifyLink(cert.id)}
                          title="Copy Verification Link"
                        >
                          <Copy size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => downloadDemoCertificate(cert)}
                          title="Download Demo Certificate"
                        >
                          <Download size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <Link
            to="/certificates"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--color-royal)',
            }}
          >
            View all certificates <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <CertificateDetailModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </div>
  );
}
