import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  Eye,
  Download,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CERTIFICATE_CATEGORIES } from '../../data/mockData';
import { certificateService } from '../../services/certificateService';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import CertificateDetailModal from '../../components/certificates/CertificateDetailModal';
import { formatDate, getExpiryInfo } from '../../utils/formatters';
import { downloadDemoCertificate } from '../../utils/certificateGenerator';

export default function CertificateManagementPage() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [refreshTick, setRefreshTick] = useState(0);
  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedCert, setSelectedCert] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const rawCertificates = useMemo(() => {
    void refreshTick;
    return isAdmin ? certificateService.getAll() : certificateService.getByUser(user?.id);
  }, [isAdmin, user?.id, refreshTick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rawCertificates.filter((c) => {
      const matchSearch =
        !q ||
        c.studentName.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const matchCat = categoryFilter === 'ALL' || c.category === categoryFilter;
      return matchSearch && matchStatus && matchCat;
    });

    return list.sort((a, b) => {
      const da = new Date(a.issueDate).getTime();
      const db = new Date(b.issueDate).getTime();
      return sortOrder === 'newest' ? db - da : da - db;
    });
  }, [rawCertificates, search, statusFilter, categoryFilter, sortOrder]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    certificateService.deleteCertificate(deleteTarget.id, user?.name || 'User');
    showToast({
      title: 'Certificate Deleted',
      message: `${deleteTarget.id} was removed from the repository.`,
      type: 'info',
    });
    setDeleteTarget(null);
    setRefreshTick((t) => t + 1);
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {isAdmin ? 'All Repository Certificates' : 'My Certificate Repository'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            Search, filter, inspect, download, or manage digital credentials.
          </p>
        </div>
        {!isAdmin && (
          <Link to="/upload" className="btn btn-primary">
            <UploadCloud size={17} />
            Upload New Certificate
          </Link>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="card" style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <Search
            size={16}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, title, or ID..."
            style={{ paddingLeft: 36 }}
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

        <select
          className="form-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          style={{ width: 195 }}
        >
          <option value="ALL">All Categories</option>
          {CERTIFICATE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          aria-label="Sort by date"
          style={{ width: 150 }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <div style={{ display: 'flex', border: '1px solid var(--border-strong)', borderRadius: 8, overflow: 'hidden' }}>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: 0 }}
            onClick={() => setViewMode('table')}
            aria-label="Table view"
          >
            <List size={16} />
          </button>
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: 0 }}
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No certificates found"
          description="No records matched your search or filter selection."
        />
      ) : viewMode === 'table' ? (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Title</th>
                  <th>Holder</th>
                  <th>Category</th>
                  <th>Issue Date</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cert) => {
                  const exp = getExpiryInfo(cert.expiryDate);
                  return (
                    <tr key={cert.id}>
                      <td className="mono" style={{ fontWeight: 600 }}>{cert.id}</td>
                      <td style={{ fontWeight: 600 }}>{cert.title}</td>
                      <td>{cert.studentName}</td>
                      <td>{cert.category}</td>
                      <td>{formatDate(cert.issueDate)}</td>
                      <td style={{ fontSize: '0.8rem', color: exp.code === 'EXPIRED' ? 'var(--color-error)' : 'var(--text-secondary)' }}>
                        {exp.label}
                      </td>
                      <td><StatusBadge status={cert.status} /></td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedCert(cert)} title="View">
                            <Eye size={15} />
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadDemoCertificate(cert)} title="Download">
                            <Download size={15} />
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(cert)} title="Delete" style={{ color: 'var(--color-error)' }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16 }}>
          {filtered.map((cert) => {
            const exp = getExpiryInfo(cert.expiryDate);
            return (
              <div key={cert.id} className="card card-hover" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-royal)' }}>
                    {cert.id}
                  </span>
                  <StatusBadge status={cert.status} />
                </div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{cert.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {cert.studentName} • {cert.institution}
                </p>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Issued {formatDate(cert.issueDate)} • {exp.label}
                </div>
                <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedCert(cert)}>
                    <Eye size={14} /> Details
                  </button>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadDemoCertificate(cert)}>
                      <Download size={15} />
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeleteTarget(cert)} style={{ color: 'var(--color-error)' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CertificateDetailModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certificate"
        message={`Are you sure you want to permanently remove "${deleteTarget?.title}" (${deleteTarget?.id}) from LocalStorage?`}
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
