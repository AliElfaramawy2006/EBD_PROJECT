
import { useState } from 'react';
import './App.css';
import ProfilePage from './ProfilePage';
import BrowseBundlesPage from './BrowseBundlesPage';
import ReservationManagementPage from './ReservationManagementPage';
import FoodListingManagementPage from './FoodListingManagementPage';

const API_URL = 'http://localhost:3000/api/auth';

function App() {
  const [mode, setMode] = useState('register');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [currentPage, setCurrentPage] = useState('home');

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

    setFormData({
      ...formData,
      [name]: value
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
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
      const response = await fetch(`${API_URL}/${mode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      setUser(data.user);

      if (data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
      }

      setMessage(data.message || 'Success!');
      setMessageType('success');
      setFormData({ name: '', email: '', password: '' });
      setErrors({});
      setCurrentPage('home');

    } catch (error) {
      setMessage(error.message || 'Could not connect to the server.');
      setMessageType('error');

    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('token');
    setCurrentPage('home');
    setMessage('You have logged out successfully.');
    setMessageType('success');
  };

  const navItems = [
    { id: 'home', label: 'Dashboard' },
    { id: 'browse', label: 'Browse Products' },
    { id: 'listings', label: 'Product Listings' },
    { id: 'reservations', label: 'Purchase Requests' },
    { id: 'profiles', label: 'My Profile' },
  ];

  const firstName = user?.name ? user.name.split(' ')[0] : '';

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
            <span className="avatar" aria-hidden="true">
              {firstName.charAt(0).toUpperCase()}
            </span>
            <button type="button" className="btn-ghost small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </header>

      {user ? (
        <main className="workspace">
          {currentPage === 'browse' ? (
            <BrowseBundlesPage token={token} />
          ) : currentPage === 'profiles' ? (
            <ProfilePage
              token={token}
              user={user}
              onUserUpdate={(updatedUser) => setUser(updatedUser)}
            />
          ) : currentPage === 'listings' ? (
            <FoodListingManagementPage token={token} />
          ) : currentPage === 'reservations' ? (
            <ReservationManagementPage token={token} />
          ) : (
            <section className="dashboard">
              <div className="dashboard-hello">
                <h1>Good to see you, {firstName}.</h1>
                <p>What would you like to do today?</p>
              </div>

              <div className="dashboard-grid">
                <button type="button" className="tile tile-browse" onClick={() => setCurrentPage('browse')}>
                  <h3>Browse Products</h3>
                  <p>Find discounted surplus food products from shops near you and send a purchase request.</p>
                </button>
                <button type="button" className="tile tile-listings" onClick={() => setCurrentPage('listings')}>
                  <h3>Manage Product Listings</h3>
                  <p>Add the products you didn&apos;t sell today, with your price and quantity.</p>
                </button>
                <button type="button" className="tile tile-reservations" onClick={() => setCurrentPage('reservations')}>
                  <h3>Manage Purchase Requests</h3>
                  <p>Confirm requests from customers, mark them ready, and hand them over at pickup.</p>
                </button>
                <button type="button" className="tile tile-profile" onClick={() => setCurrentPage('profiles')}>
                  <h3>Manage User Profile</h3>
                  <p>View and update your name and email address.</p>
                </button>
              </div>
            </section>
          )}
        </main>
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
                didn&apos;t sell today at 50–70% off. Send a purchase request, pick it
                up before closing, and keep good food out of the bin.
              </p>
              <ul className="hero-facts">
                <li><strong>50–70%</strong> off the shop price</li>
                <li><strong>Pickup</strong> before closing time</li>
                <li><strong>Local</strong> bakeries, cafes and markets</li>
              </ul>
            </div>

            <div className="auth-panel">
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={mode === 'register' ? 'active' : ''}
                  onClick={() => handleModeSwitch('register')}
                >
                  Create account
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
                <h3>Find a product</h3>
                <p>See surplus bread, meals and groceries from shops near you, with the price before and after the discount.</p>
              </li>
              <li>
                <h3>Send a purchase request</h3>
                <p>Choose how many you want. The shop confirms your request and gets it ready.</p>
              </li>
              <li>
                <h3>Pick it up</h3>
                <p>Go to the shop before closing time and collect your food.</p>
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
