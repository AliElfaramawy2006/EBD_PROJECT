import { useEffect, useState } from 'react';
import { apiRequest, CATEGORY_LABELS } from './api';

const EMPTY_BUSINESS = { businessName: '', category: 'BAKERY', address: '', phone: '' };

function ProfilePage({ token, user, onUserUpdate, onAccountDeleted }) {
  const isBusiness = user?.role === 'BUSINESS';
  const [activeTab, setActiveTab] = useState('user');
  const [userForm, setUserForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [businessForm, setBusinessForm] = useState(EMPTY_BUSINESS);
  const [hasBusiness, setHasBusiness] = useState(false);
  const [status, setStatus] = useState({ text: '', type: '' });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState('');

  useEffect(() => {
    if (!isBusiness) return;
    apiRequest('/profile/business', { token })
      .then((data) => {
        if (data.business) {
          setHasBusiness(true);
          setBusinessForm({
            businessName: data.business.businessName,
            category: data.business.category,
            address: data.business.address,
            phone: data.business.phone,
          });
        } else {
          setActiveTab('business');
        }
      })
      .catch((err) => setStatus({ text: err.message, type: 'error' }));
  }, [token, isBusiness]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setStatus({ text: '', type: '' });
    setConfirmDelete('');
  };

  const saveUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ text: '', type: '' });
    try {
      const data = await apiRequest('/profile/user', { token, method: 'PUT', body: userForm });
      onUserUpdate(data.user);
      setStatus({ text: data.message, type: 'success' });
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const saveBusiness = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ text: '', type: '' });
    try {
      const data = await apiRequest('/profile/business', { token, method: 'PUT', body: businessForm });
      setHasBusiness(true);
      setStatus({ text: data.message, type: 'success' });
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const deleteBusiness = async () => {
    setSaving(true);
    setStatus({ text: '', type: '' });
    try {
      const data = await apiRequest('/profile/business', { token, method: 'DELETE' });
      setHasBusiness(false);
      setBusinessForm(EMPTY_BUSINESS);
      setConfirmDelete('');
      setStatus({ text: data.message, type: 'success' });
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async () => {
    setSaving(true);
    setStatus({ text: '', type: '' });
    try {
      await apiRequest('/profile/user', { token, method: 'DELETE' });
      onAccountDeleted();
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
      setSaving(false);
    }
  };

  const initial = (user?.name || '?').charAt(0).toUpperCase();

  return (
    <section className="page narrow">
      <header className="page-head">
        <div>
          <h1>{isBusiness ? 'Manage profiles' : 'My profile'}</h1>
          <p>
            {isBusiness
              ? 'View and update your account and your business, or delete them.'
              : 'View and update your account information, or delete your account.'}
          </p>
        </div>
      </header>

      {isBusiness && (
        <div className="auth-tabs profile-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'user'}
            className={activeTab === 'user' ? 'active' : ''}
            onClick={() => switchTab('user')}
          >
            Your account
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'business'}
            className={activeTab === 'business' ? 'active' : ''}
            onClick={() => switchTab('business')}
          >
            Your business
          </button>
        </div>
      )}

      {activeTab === 'user' ? (
        <div className="panel">
          <div className="profile-card">
            <span className="avatar large" aria-hidden="true">{initial}</span>
            <div>
              <h2>{user?.name}</h2>
              <p>
                {user?.email} · {isBusiness ? 'Business account' : 'Customer account'}
              </p>
            </div>
          </div>

          <form className="form" onSubmit={saveUser}>
            <label className="field">
              <span>Full name</span>
              <input
                type="text"
                value={userForm.name}
                minLength={2}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Email address</span>
              <input
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                required
              />
            </label>
            <button type="submit" className="btn-primary wide" disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>

          {status.text && <p className={`status-message ${status.type}`}>{status.text}</p>}

          <div className="danger-zone">
            <h3>Delete account</h3>
            <p>
              This permanently deletes your account
              {isBusiness ? ', your business profile and all your food listings' : ' and your reservations'}.
            </p>
            {confirmDelete === 'account' ? (
              <div className="danger-actions">
                <button type="button" className="btn-danger" disabled={saving} onClick={deleteAccount}>
                  {saving ? 'Deleting...' : 'Yes, delete my account'}
                </button>
                <button type="button" className="btn-ghost" onClick={() => setConfirmDelete('')}>
                  Keep my account
                </button>
              </div>
            ) : (
              <button type="button" className="btn-danger-ghost outlined" onClick={() => setConfirmDelete('account')}>
                Delete account
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="panel">
          {!hasBusiness && (
            <p className="status-message info">
              Create your business profile so you can publish food bundles and receive reservations.
            </p>
          )}

          <form className="form" onSubmit={saveBusiness}>
            <label className="field">
              <span>Business name</span>
              <input
                type="text"
                placeholder="e.g. Nile Bakery"
                value={businessForm.businessName}
                onChange={(e) => setBusinessForm({ ...businessForm, businessName: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Category</span>
              <select
                value={businessForm.category}
                onChange={(e) => setBusinessForm({ ...businessForm, category: e.target.value })}
                required
              >
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Address</span>
              <input
                type="text"
                placeholder="Street, district, city"
                value={businessForm.address}
                onChange={(e) => setBusinessForm({ ...businessForm, address: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Phone</span>
              <input
                type="tel"
                placeholder="+20 1XX XXX XXXX"
                value={businessForm.phone}
                onChange={(e) => setBusinessForm({ ...businessForm, phone: e.target.value })}
                required
              />
            </label>
            <button type="submit" className="btn-primary wide" disabled={saving}>
              {saving ? 'Saving...' : hasBusiness ? 'Save business profile' : 'Create business profile'}
            </button>
          </form>

          {status.text && <p className={`status-message ${status.type}`}>{status.text}</p>}

          {hasBusiness && (
            <div className="danger-zone">
              <h3>Delete business profile</h3>
              <p>This removes your business and all its food listings. Your account stays.</p>
              {confirmDelete === 'business' ? (
                <div className="danger-actions">
                  <button type="button" className="btn-danger" disabled={saving} onClick={deleteBusiness}>
                    {saving ? 'Deleting...' : 'Yes, delete my business'}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setConfirmDelete('')}>
                    Keep it
                  </button>
                </div>
              ) : (
                <button type="button" className="btn-danger-ghost outlined" onClick={() => setConfirmDelete('business')}>
                  Delete business profile
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default ProfilePage;
