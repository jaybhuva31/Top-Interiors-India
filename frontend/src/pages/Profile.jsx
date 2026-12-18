import { useEffect, useState } from 'react';
import { Camera, Mail, Phone, User } from 'lucide-react';
import api, { extractErrorMessage, getAssetUrl, toArray, toPlainObject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [states, setStates] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [stateVal, setStateVal] = useState(user?.state || '');
  const [cityVal, setCityVal] = useState(user?.city || '');
  const [saving, setSaving] = useState(false);

  // Inline contact update panels
  const [editingField, setEditingField] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [updatingContact, setUpdatingContact] = useState(false);

  useEffect(() => {
    api
      .get('/api/meta/locations')
      .then((res) => {
        setStates(toArray(res.data?.states));
        setCitiesByState(toPlainObject(res.data?.cities_by_state));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setStateVal(user.state || '');
      setCityVal(user.city || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !stateVal || !cityVal) {
      showToast('Full name, state, and city are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/api/profile', {
        full_name: fullName.trim(),
        state: stateVal,
        city: cityVal,
      });
      setUser(data);
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/api/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUser(data);
      showToast('Profile photo updated.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleContactUpdate = async (fieldType) => {
    const newValue = fieldType === 'email' ? newEmail.trim() : newMobile.trim();
    if (!newValue) {
      showToast(`Please enter a valid ${fieldType}.`, 'error');
      return;
    }
    setUpdatingContact(true);
    try {
      const { data } = await api.put('/api/profile/contact', {
        field_type: fieldType,
        new_value: newValue,
      });
      setUser(data);
      setEditingField('');
      setNewEmail('');
      setNewMobile('');
      showToast(`${fieldType === 'email' ? 'Email' : 'Mobile number'} updated.`);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUpdatingContact(false);
    }
  };

  const availableCities = stateVal ? toArray(citiesByState[stateVal]) : [];
  const initial = (user?.full_name || 'V').charAt(0).toUpperCase();

  return (
    <div>
      {/* Header row with Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '9999px',
              background: 'var(--warm-beige)',
              color: 'var(--dark-brown)',
              border: '1px solid var(--border-input)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 700,
              overflow: 'hidden',
            }}
          >
            {user?.avatar_url ? (
              <img src={getAssetUrl(user.avatar_url)} alt={user.full_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              initial || <User size={28} />
            )}
          </div>
          <label
            title="Change profile photo"
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 26,
              height: 26,
              borderRadius: '9999px',
              background: 'var(--primary)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              border: '2px solid #ffffff',
            }}
          >
            <Camera size={13} />
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => handleAvatarUpload(e.target.files?.[0])} />
          </label>
        </div>

        <div>
          <h2 className="page-title" style={{ textTransform: 'uppercase' }}>{user?.full_name}</h2>
          <p className="page-subtitle">Manage your account details and contact preferences</p>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleProfileSave} className="form-section-card">
        <div className="form-grid-2">
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Full Name <span className="req-star">*</span></label>
            <input
              type="text"
              className="form-control"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">State <span className="req-star">*</span></label>
            <select
              className="form-select"
              value={stateVal}
              onChange={(e) => {
                setStateVal(e.target.value);
                setCityVal('');
              }}
              required
            >
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">City <span className="req-star">*</span></label>
            <select
              className="form-select"
              value={cityVal}
              onChange={(e) => setCityVal(e.target.value)}
              disabled={!stateVal}
              required
            >
              <option value="">Select City</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Updating...' : 'Update Profile'}
          </button>
        </div>
      </form>

      {/* Contact Verification Rows */}
      <div className="form-section-card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Contact Information</h3>

        {/* Email Row */}
        <div style={{ padding: '14px 0', borderBottom: '1px solid var(--border-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="kpi-icon"><Mail size={17} /></div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Email Address</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.email}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => setEditingField(editingField === 'email' ? '' : 'email')}
            >
              Update
            </button>
          </div>

          {editingField === 'email' && (
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <input
                type="email"
                className="form-control"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="name@example.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingField('')}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleContactUpdate('email')} disabled={updatingContact}>
                Save Email
              </button>
            </div>
          )}
        </div>

        {/* Mobile Row */}
        <div style={{ paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="kpi-icon"><Phone size={17} /></div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mobile Number</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>+91 {user?.mobile}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => setEditingField(editingField === 'mobile' ? '' : 'mobile')}
            >
              Update
            </button>
          </div>

          {editingField === 'mobile' && (
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <input
                type="tel"
                className="form-control"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="9876543210"
                value={newMobile}
                onChange={(e) => setNewMobile(e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingField('')}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleContactUpdate('mobile')} disabled={updatingContact}>
                Save Mobile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
