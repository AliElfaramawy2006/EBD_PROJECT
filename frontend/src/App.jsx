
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

  return (
    <main className="auth-page">
      <section className="auth-card">

        <h1 id="project-name">Nema</h1>
        <h2>Rescue Food. Save Money. Reduce Waste.</h2>

        <p className="intro">
          Discover surplus food bundles from nearby bakeries, cafes,
          and supermarkets at discounted prices.
        </p>

        {user ? (
          <div className="welcome-section">

            <nav className="app-nav">

              <button
                type="button"
                className={currentPage === 'home' ? 'active' : ''}
                onClick={() => setCurrentPage('home')}
              >
                Dashboard
              </button>

              <button
                type="button"
                className={currentPage === 'browse' ? 'active' : ''}
                onClick={() => setCurrentPage('browse')}
              >
                Browse Bundles
              </button>

              <button
                type="button"
                className={currentPage === 'profiles' ? 'active' : ''}
                onClick={() => setCurrentPage('profiles')}
              >
                Manage Profiles
              </button>

              <button
                type="button"
                className={currentPage === 'listings' ? 'active' : ''}
                onClick={() => setCurrentPage('listings')}
              >
                Manage Food Listings
              </button>

              <button
                type="button"
                className={currentPage === 'reservations' ? 'active' : ''}
                onClick={() => setCurrentPage('reservations')}
              >
                Manage Reservations
              </button>

              <button
                type="button"
                onClick={handleLogout}
              >
                Log Out
              </button>

            </nav>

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

              <>
                <h3>Welcome, {user.name}!</h3>
                <p>You are successfully logged in to Nema.</p>
              </>

            )}

          </div>

        ) : (

          <>
            <div className="auth-tabs">

              <button
                type="button"
                className={mode === 'register' ? 'active' : ''}
                onClick={() => handleModeSwitch('register')}
              >
                Register
              </button>

              <button
                type="button"
                className={mode === 'login' ? 'active' : ''}
                onClick={() => handleModeSwitch('login')}
              >
                Login
              </button>

            </div>

            <form onSubmit={handleSubmit} noValidate>

              {mode === 'register' && (
                <label>
                  Full Name

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    className={errors.name ? 'input-error' : ''}
                  />

                  {errors.name && (
                    <span className="field-error">
                      {errors.name}
                    </span>
                  )}
                </label>
              )}

              <label>
                Email Address

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'input-error' : ''}
                />

                {errors.email && (
                  <span className="field-error">
                    {errors.email}
                  </span>
                )}
              </label>

              <label>
                Password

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

                {errors.password && (
                  <span className="field-error">
                    {errors.password}
                  </span>
                )}
              </label>

              <button type="submit" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Login'}
              </button>

            </form>

            {message && (
              <p className={`status-message ${messageType}`}>
                {message}
              </p>
            )}

          </>

        )}

        <section className="how-nema-works">

          <div className="how-nema-heading">
            <h2>How Nema Works</h2>

            <p>
              Saving food and money has never been easier.
              Follow three simple steps to enjoy great food at lower prices.
            </p>
          </div>

          <div className="how-nema-steps">

            <div className="how-nema-card">
              <div className="how-nema-number">01</div>
              <h3>Discover Discounted Food</h3>

              <p>
                Explore delicious surplus food bundles from nearby
                bakeries, cafes, and supermarkets at discounted prices.
              </p>
            </div>

            <div className="how-nema-card">
              <div className="how-nema-number">02</div>
              <h3>Reserve Your Food</h3>

              <p>
                Choose your favorite food bundle and reserve it
                easily before it sells out.
              </p>
            </div>

            <div className="how-nema-card">
              <div className="how-nema-number">03</div>
              <h3>Pick It Up</h3>

              <p>
                Visit the business at the selected pickup time
                and collect your reserved food.
              </p>
            </div>

          </div>
        </section>

        <section className="partner-section">

          <h3>Partner With Nema</h3>

          <p>
            Are you a bakery, cafe, or supermarket with daily surplus food?
            Join Nema as a partner business to list unsold meals and groceries,
            attract new local customers, reduce food waste, and earn extra
            revenue from food that would otherwise go to waste.
          </p>

        </section>

        <p className="footer-text">
          Good food deserves a second chance.
        </p>

      </section>
    </main>
  );
}

export default App;
