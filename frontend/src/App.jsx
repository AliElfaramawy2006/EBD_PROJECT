import { useEffect, useState } from 'react';
import './App.css';
import ProfilePage from './ProfilePage';
import BrowseBundlesPage from './BrowseBundlesPage';
import ReservationManagementPage from './ReservationManagementPage';
import FoodListingManagementPage from './FoodListingManagementPage';
import MyReservationsPage from './MyReservationsPage';
import { apiRequest } from './api';

const CUSTOMER_NAV = [
  { id: 'home', label: 'Home' },
  { id: 'browse', label: 'Browse bundles' },
  { id: 'my-reservations', label: 'My reservations' },
  { id: 'profile', label: 'Profile' },
];

const BUSINESS_NAV = [
  { id: 'home', label: 'Home' },
  { id: 'listings', label: 'My food listings' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'profile', label: 'Profiles' },
];

function App() {
  const [mode, setMode] = useState('register');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CUSTOMER',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [restoring, setRestoring] = useState(Boolean(localStorage.getItem('token')));
  const [currentPage, setCurrentPage] = useState('home');

  // Keep the user logged in after a page refresh
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (!savedToken) return;

    apiRequest('/profile/user', { token: savedToken })
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('token');
        setToken('');
      })
      .finally(() => setRestoring(false));
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (mode === 'register' && formData.name.trim().length < 2) {
      newErrors.name = 'Please enter your full name (at least 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setMessage('');
    setMessageType('');
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setMessageType('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const body =
        mode === 'register'
          ? formData
          : { email: formData.email, password: formData.password };

      const data = await apiRequest(`/auth/${mode}`, { method: 'POST', body });

      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('token', data.token);
      setFormData({ name: '', email: '', password: '', role: 'CUSTOMER' });
      setErrors({});
      setCurrentPage('home');
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = (text = 'You have logged out successfully.') => {
    setUser(null);
    setToken('');
    localStorage.removeItem('token');
    setCurrentPage('home');
    setMode('login');
    setMessage(text);
    setMessageType('success');
  };

  const isBusiness = user?.role === 'BUSINESS';
  const navItems = isBusiness ? BUSINESS_NAV : CUSTOMER_NAV;
  const firstName = user?.name ? user.name.split(' ')[0] : '';

  if (restoring) {
    return <div className="boot">Loading Nema…</div>;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'browse':
        return <BrowseBundlesPage token={token} user={user} />;
      case 'my-reservations':
        return <MyReservationsPage token={token} onBrowse={() => setCurrentPage('browse')} />;
      case 'listings':
        return <FoodListingManagementPage token={token} onOpenProfile={() => setCurrentPage('profile')} />;
      case 'reservations':
        return <ReservationManagementPage token={token} onOpenProfile={() => setCurrentPage('profile')} />;
      case 'profile':
        return (
          <ProfilePage
            token={token}
            user={user}
            onUserUpdate={(updatedUser) => setUser(updatedUser)}
            onAccountDeleted={() => handleLogout('Your account has been deleted.')}
          />
        );
      default:
        return (
          <section className="dashboard">
            <div className="dashboard-hello">
              <h1>Good to see you, {firstName}.</h1>
              <p>
                {isBusiness
                  ? 'List what you didn’t sell today and manage the pickups.'
                  : 'Find surplus food near you and reserve it before closing time.'}
              </p>
            </div>

            <div className="account-strip">
              <span className="avatar large" aria-hidden="true">
                {firstName.charAt(0).toUpperCase()}
              </span>
              <dl>
                <div>
                  <dt>Name</dt>
                  <dd>{user.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{user.email}</dd>
                </div>
                <div>
                  <dt>Account type</dt>
                  <dd>{isBusiness ? 'Business' : 'Customer'}</dd>
                </div>
                {user.createdAt && (
                  <div>
                    <dt>Member since</dt>
                    <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="dashboard-grid">
              {isBusiness ? (
                <>
                  <button type="button" className="tile" onClick={() => setCurrentPage('listings')}>
                    <h3>Manage food listings</h3>
                    <p>Create, edit or delete your surplus food bundles.</p>
                  </button>
                  <button type="button" className="tile tile-dark" onClick={() => setCurrentPage('reservations')}>
                    <h3>Manage reservations</h3>
                    <p>Confirm or cancel orders and update their pickup status.</p>
                  </button>
                  <button type="button" className="tile" onClick={() => setCurrentPage('profile')}>
                    <h3>Business profile</h3>
                    <p>Your shop name, category, address and phone number.</p>
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="tile tile-dark" onClick={() => setCurrentPage('browse')}>
                    <h3>Browse food bundles</h3>
                    <p>Discounted bundles from bakeries, cafes and supermarkets near you.</p>
                  </button>
                  <button type="button" className="tile" onClick={() => setCurrentPage('my-reservations')}>
                    <h3>My reservations</h3>
                    <p>Track each order from reserved to ready for pickup and collected.</p>
                  </button>
                  <button type="button" className="tile" onClick={() => setCurrentPage('profile')}>
                    <h3>My profile</h3>
                    <p>Update your name and email, or delete your account.</p>
                  </button>
                </>
              )}
            </div>
          </section>
        );
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <button
          type="button"
          className="brand"
          onClick={() => user && setCurrentPage('home')}
        >
          <span className="brand-mark" aria-hidden="true">ن</span>
          <span className="brand-name">Nema</span>
        </button>

        {user && (
          <nav className="app-nav" aria-label="Main">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={currentPage === item.id ? 'active' : ''}
                aria-current={currentPage === item.id ? 'page' : undefined}
                onClick={() => setCurrentPage(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        {user && (
          <div className="topbar-user">
            <span className="role-pill">{isBusiness ? 'Business' : 'Customer'}</span>
            <span className="avatar" aria-hidden="true">
              {firstName.charAt(0).toUpperCase()}
            </span>
            <button type="button" className="btn-ghost small" onClick={() => handleLogout()}>
              Log out
            </button>
          </div>
        )}
      </header>

      {user ? (
        <main className="workspace">{renderPage()}</main>
      ) : (
        <main className="landing">
          <section className="hero">
            <div className="hero-copy">
              <h1>
                Tonight&apos;s leftovers,
                <br />
                tomorrow&apos;s savings.
              </h1>
              <p className="hero-lead">
                Bakeries, cafes and supermarkets near you list the food they
                didn&apos;t sell today at 50–70% off. Reserve a bundle, pick it
                up before closing, and keep good food out of the bin.
              </p>
              <ul className="hero-facts">
                <li><strong>50–70%</strong> off the shop price</li>
                <li><strong>Pickup</strong> before closing time</li>
                <li><strong>Local</strong> bakeries, cafes and markets</li>
              </ul>
            </div>

            <div className="auth-panel" id="auth">
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={mode === 'register' ? 'active' : ''}
                  onClick={() => handleModeSwitch('register')}
                >
                  Register
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={mode === 'login' ? 'active' : ''}
                  onClick={() => handleModeSwitch('login')}
                >
                  Log in
                </button>
              </div>

              <form className="form" onSubmit={handleSubmit} noValidate>
                {mode === 'register' && (
                  <>
                    <fieldset className="role-choice">
                      <legend>I want to</legend>
                      <label className={formData.role === 'CUSTOMER' ? 'selected' : ''}>
                        <input
                          type="radio"
                          name="role"
                          value="CUSTOMER"
                          checked={formData.role === 'CUSTOMER'}
                          onChange={handleChange}
                        />
                        <strong>Buy food</strong>
                        <span>Customer account</span>
                      </label>
                      <label className={formData.role === 'BUSINESS' ? 'selected' : ''}>
                        <input
                          type="radio"
                          name="role"
                          value="BUSINESS"
                          checked={formData.role === 'BUSINESS'}
                          onChange={handleChange}
                        />
                        <strong>Sell surplus food</strong>
                        <span>Business account</span>
                      </label>
                    </fieldset>

                    <label className="field">
                      <span>Full name</span>
                      <input
                        type="text"
                        name="name"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={handleChange}
                        className={errors.name ? 'input-error' : ''}
                      />
                      {errors.name && <span className="field-error">{errors.name}</span>}
                    </label>
                  </>
                )}

                <label className="field">
                  <span>Email</span>
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? 'input-error' : ''}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </label>

                <label className="field">
                  <span>Password</span>
                  <div className="password-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="At least 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      className={errors.password ? 'input-error' : ''}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password && <span className="field-error">{errors.password}</span>}
                </label>

                <button type="submit" className="btn-primary wide" disabled={loading}>
                  {loading
                    ? 'Please wait...'
                    : mode === 'register'
                      ? 'Create account'
                      : 'Log in'}
                </button>
              </form>

              {message && (
                <p className={`status-message ${messageType}`}>{message}</p>
              )}
            </div>
          </section>

          <section className="how-it-works">
            <h2>How Nema works</h2>
            <ol className="steps">
              <li>
                <h3>Find a bundle</h3>
                <p>See surplus bread, meals and groceries from shops near you, with the price before and after the discount.</p>
              </li>
              <li>
                <h3>Reserve it</h3>
                <p>Choose how many you want. The shop confirms your reservation and gets it ready.</p>
              </li>
              <li>
                <h3>Pick it up</h3>
                <p>Go to the pickup address before the deadline and collect your food.</p>
              </li>
            </ol>
          </section>

          <section className="partner-band">
            <div>
              <h2>Run a bakery, cafe or supermarket?</h2>
              <p>
                List what you didn&apos;t sell today, reach new customers nearby,
                and earn back money on food that would otherwise be thrown away.
              </p>
            </div>
            <button
              type="button"
              className="btn-saffron"
              onClick={() => {
                handleModeSwitch('register');
                setFormData((f) => ({ ...f, role: 'BUSINESS' }));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Join as a partner
            </button>
          </section>

          <footer className="site-footer">Good food deserves a second chance.</footer>
        </main>
      )}
    </div>
  );
}

export default App;
