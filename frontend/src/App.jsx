import { useEffect, useState } from 'react';
import './App.css';
import ProfilePage from './ProfilePage';
import BrowseBundlesPage from './BrowseBundlesPage';
import ReservationManagementPage from './ReservationManagementPage';
import FoodListingManagementPage from './FoodListingManagementPage';
import MyReservationsPage from './MyReservationsPage';
import { apiRequest } from './api';

// Nema logo: a fresh loaf with a leaf (good food, saved)
function NemaLogo({ size = 40 }) {
  return (
    <svg className="brand-logo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#1a5c44" />
      <g transform="translate(0 5)">
        <path d="M10 39c0-12 9.8-20 22-20s22 8 22 20c0 4.4-3.1 7-7.4 7H17.4C13.1 46 10 43.4 10 39z" fill="#f2b33d" />
        <path d="M21 26.5l3.4 7M30 23.5l3 8M39.5 25l2.6 7.4" stroke="#b97a10" strokeWidth="3" strokeLinecap="round" />
        <path d="M43.5 19.5c.4-6.3 4.6-10.3 11-10.8-.4 6.3-4.6 10.4-11 10.8z" fill="#8fd6a8" />
      </g>
    </svg>
  );
}

// Contact details shown in the footer and the Contact us window.
// Paste the real social media links here when the accounts exist.
const CONTACT = {
  hotline: '15540',
  email: 'support@nema.com',
  social: [
    { name: 'Facebook', url: '' },
    { name: 'Instagram', url: '' },
    { name: 'TikTok', url: '' },
  ],
};

const SOCIAL_ICONS = {
  Facebook: 'M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z',
  Instagram: 'M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 3c-2.4 0-2.7 0-3.7.1-3.4.2-5 1.8-5.2 5.2C3 9.3 3 9.6 3 12s0 2.7.1 3.7c.2 3.4 1.8 5 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c3.4-.2 5-1.8 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.2-3.4-1.8-5-5.2-5.2C14.7 3 14.4 3 12 3zm0 1.6c2.4 0 2.6 0 3.6.1 2.4.1 3.6 1.3 3.7 3.7.1 1 .1 1.2.1 3.6s0 2.6-.1 3.6c-.1 2.4-1.3 3.6-3.7 3.7-1 .1-1.2.1-3.6.1s-2.6 0-3.6-.1c-2.4-.1-3.6-1.3-3.7-3.7-.1-1-.1-1.2-.1-3.6s0-2.6.1-3.6c.1-2.4 1.3-3.6 3.7-3.7 1-.1 1.2-.1 3.6-.1z',
  TikTok: 'M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z',
};

function SocialLinks() {
  return (
    <div className="social">
      {CONTACT.social.map((s) =>
        s.url ? (
          <a key={s.name} href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SOCIAL_ICONS[s.name]} /></svg>
          </a>
        ) : (
          <span key={s.name} className="soon" title={`${s.name}: coming soon`} aria-label={`${s.name}: coming soon`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SOCIAL_ICONS[s.name]} /></svg>
          </span>
        )
      )}
    </div>
  );
}

function SiteFooter({ onContact }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <NemaLogo />
          <div>
            <strong>Nema</strong>
            <p>Good food deserves a second chance.</p>
          </div>
        </div>
        <div className="footer-col">
          <h4>Contact</h4>
          <p>Hotline: <a href={`tel:${CONTACT.hotline}`}>{CONTACT.hotline}</a></p>
          <p>Email: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          <button type="button" className="btn-saffron small" onClick={onContact}>Contact us</button>
        </div>
        <div className="footer-col">
          <h4>Follow us</h4>
          <SocialLinks />
          <p className="footer-note">Our social pages are coming soon.</p>
        </div>
      </div>
      <p className="footer-bottom">© 2026 Nema · Electronic Business Development (BINF 503)</p>
    </footer>
  );
}

function ContactDialog({ onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="contact-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="contact-title">Contact us</h2>
        <p>Questions about a reservation, or want to list your shop on Nema? We&apos;re happy to help.</p>
        <div className="contact-options">
          <a className="contact-option" href={`tel:${CONTACT.hotline}`}>
            <span>Call our hotline</span>
            <strong>{CONTACT.hotline}</strong>
          </a>
          <a className="contact-option" href={`mailto:${CONTACT.email}?subject=Nema%20question`}>
            <span>Email us</span>
            <strong>{CONTACT.email}</strong>
          </a>
        </div>
        <p className="muted">Every day, 9 AM to 11 PM.</p>
        <button type="button" className="btn-ghost" onClick={onClose} autoFocus>Close</button>
      </div>
    </div>
  );
}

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
  const [guest, setGuest] = useState(false);
  const [showContact, setShowContact] = useState(false);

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
      setGuest(false);
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // Guests can browse bundles without an account, then log in to reserve
  const startGuest = () => {
    setGuest(true);
    window.scrollTo({ top: 0 });
  };

  const leaveGuest = (newMode = 'login', text = '') => {
    setGuest(false);
    handleModeSwitch(newMode);
    if (text) {
      setMessage(text);
      setMessageType('success');
    }
    window.scrollTo({ top: 0 });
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
          <NemaLogo />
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

        {!user && guest && (
          <nav className="app-nav" aria-label="Main">
            <button type="button" className="active" aria-current="page">
              Browse bundles
            </button>
          </nav>
        )}

        {!user && (
          <div className="topbar-user">
            {guest && <span className="role-pill">Guest</span>}
            <button type="button" className="btn-ghost small" onClick={() => setShowContact(true)}>
              Contact us
            </button>
            {guest && (
              <>
                <button type="button" className="btn-ghost small" onClick={() => leaveGuest('login')}>
                  Log in
                </button>
                <button type="button" className="btn-primary small" onClick={() => leaveGuest('register')}>
                  Register
                </button>
              </>
            )}
          </div>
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
        <>
          <main className="workspace">{renderPage()}</main>
          <SiteFooter onContact={() => setShowContact(true)} />
        </>
      ) : guest ? (
        <>
          <main className="workspace">
            <BrowseBundlesPage
              token=""
              user={null}
              isGuest
              onLoginRequired={() =>
                leaveGuest('login', 'Log in or create a free account to reserve this bundle.')
              }
            />
          </main>
          <SiteFooter onContact={() => setShowContact(true)} />
        </>
      ) : (
        <main className="landing">
          <section className="hero">
            <div className="hero-copy">
              <p className="hero-badge"><span>New</span> Surplus food rescue in Cairo</p>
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
              <div className="hero-actions">
                <button type="button" className="btn-saffron" onClick={startGuest}>
                  Browse as guest
                </button>
                <span>No account needed to look around.</span>
              </div>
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

              <div className="guest-divider"><span>or</span></div>
              <button type="button" className="btn-ghost wide" onClick={startGuest}>
                Continue as guest
              </button>
            </div>
          </section>

          <section className="photo-band">
            <img src="/images/bakery.jpg" alt="Fresh baladi bread, rolls and a seeded loaf" />
            <div className="photo-caption">
              <h2>Still fresh. Half the price.</h2>
              <p>
                Every evening, good bread and meals are left on the shelf. With
                Nema they go to someone nearby, not to the bin.
              </p>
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

          <SiteFooter onContact={() => setShowContact(true)} />
        </main>
      )}

      {showContact && <ContactDialog onClose={() => setShowContact(false)} />}
    </div>
  );
}

export default App;
