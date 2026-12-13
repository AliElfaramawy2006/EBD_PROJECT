import { useEffect, useState } from 'react';

const PROFILE_API = 'http://localhost:3000/api/profile';

function ProfilePage({ token, user, onUserUpdate }) {
  const [activeTab, setActiveTab] = useState('user');
  const [userForm, setUserForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [businessForm, setBusinessForm] = useState({
    businessName: '',
    email: '',
    address: '',
    phone: '',
  });
  const [status, setStatus] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const fetchProfiles = async () => {
      if (!token) return;
      try {
        const [userRes, bizRes] = await Promise.all([
          fetch(`${PROFILE_API}/user`, { headers: authHeaders }),
          fetch(`${PROFILE_API}/business`, { headers: authHeaders }),
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.user) {
            setUserForm({
              name: userData.user.name || '',
              email: userData.user.email || '',
            });
          }
        }

        if (bizRes.ok) {
          const bizData = await bizRes.json();
          if (bizData.business) {
            setBusinessForm({
              businessName: bizData.business.businessName || '',
              email: bizData.business.email || '',
              address: bizData.business.address || '',
              phone: bizData.business.phone || '',
            });
          }
        }
      } catch (err) {
        setStatus({ text: 'Could not load profile data.', type: 'error' });
      }
    };

    fetchProfiles();
  }, [token]);

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ text: '', type: '' });

    try {
      const res = await fetch(`${PROFILE_API}/user`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(userForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');

      onUserUpdate(data.user);
      setStatus({ text: data.message, type: 'success' });
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBusinessSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ text: '', type: '' });

    try {
      const res = await fetch(`${PROFILE_API}/business`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(businessForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Save failed');

      setStatus({ text: data.message, type: 'success' });
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page narrow">
      <header className="page-head">
        <div>
          <h1>Profile</h1>
          <p>Keep your details and your shop&apos;s contact information up to date.</p>
        </div>
      </header>

      <div className="panel">

      <div className="auth-tabs">
        <button
          type="button"
          className={activeTab === 'user' ? 'active' : ''}
          onClick={() => {
            setActiveTab('user');
            setStatus({ text: '', type: '' });
          }}
        >
          Your details
        </button>
        <button
          type="button"
          className={activeTab === 'business' ? 'active' : ''}
          onClick={() => {
            setActiveTab('business');
            setStatus({ text: '', type: '' });
          }}
        >
          Your shop
        </button>
      </div>

      {activeTab === 'user' ? (
        <form className="form" onSubmit={handleUserSubmit}>
          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              required
            />
          </label>
          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              required
            />
          </label>
          <button type="submit" className="btn-primary wide" disabled={loading}>
            {loading ? 'Saving...' : 'Save User Profile'}
          </button>
        </form>
      ) : (
        <form className="form" onSubmit={handleBusinessSubmit}>
          <label className="field">
            <span>Business Name</span>
            <input
              type="text"
              placeholder="e.g., Nile Bakery"
              value={businessForm.businessName}
              onChange={(e) =>
                setBusinessForm({ ...businessForm, businessName: e.target.value })
              }
              required
            />
          </label>
          <label className="field">
            <span>Business Email</span>
            <input
              type="email"
              placeholder="contact@bakery.com"
              value={businessForm.email}
              onChange={(e) =>
                setBusinessForm({ ...businessForm, email: e.target.value })
              }
              required
            />
          </label>
          <label className="field">
            <span>Address</span>
            <input
              type="text"
              placeholder="Street, District, City"
              value={businessForm.address}
              onChange={(e) =>
                setBusinessForm({ ...businessForm, address: e.target.value })
              }
              required
            />
          </label>
          <label className="field">
            <span>Phone (Optional)</span>
            <input
              type="text"
              placeholder="+20 1XX XXX XXXX"
              value={businessForm.phone}
              onChange={(e) =>
                setBusinessForm({ ...businessForm, phone: e.target.value })
              }
            />
          </label>
          <button type="submit" className="btn-primary wide" disabled={loading}>
            {loading ? 'Saving...' : 'Save Business Profile'}
          </button>
        </form>
      )}

      {status.text && (
        <p className={`status-message ${status.type}`}>{status.text}</p>
      )}
      </div>
    </section>
  );
}

export default ProfilePage;