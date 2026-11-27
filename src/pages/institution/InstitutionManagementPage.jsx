import { useMemo, useState } from 'react';
import { Building2, Plus, Search, Eye, Edit3, X } from 'lucide-react';
import { institutionService } from '../../services/institutionService';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

const INSTITUTION_TYPES = ['University', 'Technical Academy', 'Certification Body', 'Regulatory Institute'];

export default function InstitutionManagementPage() {
  const { showToast } = useToast();
  const [refreshTick, setRefreshTick] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [formModal, setFormModal] = useState({ open: false, mode: 'add', data: null });
  const [viewTarget, setViewTarget] = useState(null);

  const institutions = useMemo(() => {
    void refreshTick;
    return institutionService.getAll();
  }, [refreshTick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return institutions.filter((inst) => {
      const matchStatus = statusFilter === 'ALL' || inst.status === statusFilter;
      const matchSearch =
        !q ||
        inst.name.toLowerCase().includes(q) ||
        inst.id.toLowerCase().includes(q) ||
        inst.email.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [institutions, search, statusFilter]);

  const openAddModal = () => {
    setFormModal({
      open: true,
      mode: 'add',
      data: {
        id: `INST-${Math.floor(1000 + Math.random() * 9000)}`,
        name: '',
        type: INSTITUTION_TYPES[0],
        email: '',
        status: 'Active',
        location: '',
        accreditationCode: '',
      },
    });
  };

  const openEditModal = (inst) => {
    setFormModal({
      open: true,
      mode: 'edit',
      data: { ...inst },
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const { mode, data } = formModal;
    try {
      if (mode === 'add') {
        institutionService.create(data);
        showToast({ title: 'Institution Added', message: `${data.name} registered successfully.`, type: 'success' });
      } else {
        institutionService.update(data.id, data);
        showToast({ title: 'Institution Updated', message: `${data.name} details saved.`, type: 'success' });
      }
      setFormModal({ open: false, mode: 'add', data: null });
      setRefreshTick((t) => t + 1);
    } catch (err) {
      showToast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Institution Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            Onboard, inspect, and manage accredited issuing institutions.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={17} />
          Add Institution
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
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
            placeholder="Search by institution name, ID, or email..."
            style={{ paddingLeft: 36 }}
          />
        </div>
        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter institution status"
          style={{ width: 180 }}
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState icon={Building2} title="No institutions found" description="Try another search query or add a new institution." />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Institution ID</th>
                  <th>Institution Name</th>
                  <th>Type</th>
                  <th>Contact Email</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inst) => (
                  <tr key={inst.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{inst.id}</td>
                    <td style={{ fontWeight: 600 }}>{inst.name}</td>
                    <td>{inst.type}</td>
                    <td>{inst.email}</td>
                    <td><StatusBadge status={inst.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setViewTarget(inst)} title="View Details">
                          <Eye size={15} />
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEditModal(inst)} title="Edit Institution">
                          <Edit3 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {formModal.open && formModal.data && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Institution Form">
          <div className="modal-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {formModal.mode === 'add' ? 'Add New Institution' : 'Edit Institution'}
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setFormModal({ open: false, mode: 'add', data: null })}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Institution ID *</label>
                  <input
                    type="text"
                    className="form-input mono"
                    value={formModal.data.id}
                    disabled={formModal.mode === 'edit'}
                    onChange={(e) => setFormModal({ ...formModal, data: { ...formModal.data, id: e.target.value } })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Type *</label>
                  <select
                    className="form-select"
                    value={formModal.data.type}
                    onChange={(e) => setFormModal({ ...formModal, data: { ...formModal.data, type: e.target.value } })}
                  >
                    {INSTITUTION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Institution Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formModal.data.name}
                  onChange={(e) => setFormModal({ ...formModal, data: { ...formModal.data, name: e.target.value } })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Email *</label>
                <input
                  type="email"
                  className="form-input"
                  value={formModal.data.email}
                  onChange={(e) => setFormModal({ ...formModal, data: { ...formModal.data, email: e.target.value } })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formModal.data.location || ''}
                    onChange={(e) => setFormModal({ ...formModal, data: { ...formModal.data, location: e.target.value } })}
                    placeholder="City, Country"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status *</label>
                  <select
                    className="form-select"
                    value={formModal.data.status}
                    onChange={(e) => setFormModal({ ...formModal, data: { ...formModal.data, status: e.target.value } })}
                  >
                    <option value="Active">Active</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setFormModal({ open: false, mode: 'add', data: null })}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {formModal.mode === 'add' ? 'Create Institution' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Institution Details Modal */}
      {viewTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Institution Details">
          <div className="modal-panel" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{viewTarget.name}</h3>
              <StatusBadge status={viewTarget.status} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: '0.88rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 700 }}>INSTITUTION ID</div>
                <div className="mono" style={{ fontWeight: 600 }}>{viewTarget.id}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 700 }}>TYPE</div>
                <div>{viewTarget.type}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 700 }}>EMAIL</div>
                <div>{viewTarget.email}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 700 }}>LOCATION</div>
                <div>{viewTarget.location || 'Global'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 700 }}>ACCREDITATION</div>
                <div className="mono">{viewTarget.accreditationCode || '—'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem', fontWeight: 700 }}>CREDENTIALS ISSUED</div>
                <div style={{ fontWeight: 700 }}>{(viewTarget.issuedCount || 0).toLocaleString()}</div>
              </div>
            </div>
            <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setViewTarget(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
