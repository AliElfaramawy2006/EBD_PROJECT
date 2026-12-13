import { useEffect, useState } from 'react';

const PROFILE_API = 'http://localhost:3000/api/profile';

function ProfilePage({ token, user, onUserUpdate }) {
  const [userForm, setUserForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [status, setStatus] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${PROFILE_API}/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUserForm({
              name: data.user.name || '',
              email: data.user.email || '',
            });
          }
        }
      } catch {
        setStatus({ text: 'Could not load your profile.', type: 'error' });
      }
    };

    fetchProfile();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ text: '', type: '' });

    try {
      const res = await fetch(`${PROFILE_API}/user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(userForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');

      onUserUpdate(data.user);
      setStatus({ text: data.message || 'Profile updated.', type: 'success' });
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const initial = (userForm.name || user?.name || '?').charAt(0).toUpperCase();

  return (
    <section className="page narrow">
      <header className="page-head">
        <div>
          <h1>Manage User Profile</h1>
          <p>View and update your name and email address.</p>
        </div>
      </header>

      <div className="panel">
        <div className="profile-card">
          <span className="avatar large" aria-hidden="true">{initial}</span>
          <div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Full name</span>
            <input
              type="text"
              value={userForm.name}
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
          <button type="submit" className="btn-primary wide" disabled={loading}>
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        {status.text && (
          <p className={`status-message ${status.type}`}>{status.text}</p>
        )}
      </div>
    </section>
  );
}

export default ProfilePage;
