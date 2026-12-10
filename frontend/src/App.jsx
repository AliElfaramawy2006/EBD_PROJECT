
import { useState, useEffect } from 'react';
import './App.css';
import ProfilePage from './ProfilePage';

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

  const [listings, setListings] = useState([]);
  const [listingLoading, setListingLoading] = useState(false);
  const [listingMessage, setListingMessage] = useState('');

  const [listingForm, setListingForm] = useState({
    title: '',
    description: '',
    price: '',
    originalPrice: '',
    quantity: '',
    expiryDate: ''
  });

  const [editingId, setEditingId] = useState(null);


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

    if (!validateForm()) {
      return;
    }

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

<<<<<<< HEAD
      setUser(data.user);
      if (data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
      }
      setMessage(data.message || 'Success!');
=======
     setUser(data.user);
setToken(data.token);
setMessage(data.message || 'Success!');
>>>>>>> 6344cf0 (Implement food listing management CRUD)
      setMessageType('success');
      setFormData({ name: '', email: '', password: '' });
      setErrors({});
    } catch (error) {
      setMessage(error.message || 'Could not connect to the server.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
<<<<<<< HEAD
    setUser(null);
    setToken('');
    localStorage.removeItem('token');
    setCurrentPage('home');
    setMessage('You have logged out successfully.');
    setMessageType('success');
=======
  setUser(null);
  setToken('');
  setMessage('You have logged out successfully.');
  setMessageType('success');
};
  const fetchListings = async () => {
  if (!token) return;

  setListingLoading(true);

  try {
    const response = await fetch(
      'http://localhost:3000/api/food-listings/my',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not load listings.');
    }

    setListings(data.listings);
  } catch (error) {
    setListingMessage(error.message);
  } finally {
    setListingLoading(false);
  }
};

useEffect(() => {
  if (user && token) {
    fetchListings();
  }
}, [user, token]);
const handleListingChange = (event) => {
  const { name, value } = event.target;

  setListingForm({
    ...listingForm,
    [name]: value
  });
};

const handleListingSubmit = async (event) => {
  event.preventDefault();
  setListingMessage('');

  const listingData = {
    ...listingForm,
    price: Number(listingForm.price),
    originalPrice: listingForm.originalPrice
      ? Number(listingForm.originalPrice)
      : undefined,
    quantity: Number(listingForm.quantity)
>>>>>>> 6344cf0 (Implement food listing management CRUD)
  };

  try {
    const url = editingId
      ? `http://localhost:3000/api/food-listings/${editingId}`
      : 'http://localhost:3000/api/food-listings';

    const response = await fetch(url, {
      method: editingId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(listingData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not save listing.');
    }

    setListingMessage(data.message);
    setListingForm({
      title: '',
      description: '',
      price: '',
      originalPrice: '',
      quantity: '',
      expiryDate: ''
    });
    setEditingId(null);
    fetchListings();
  } catch (error) {
    setListingMessage(error.message);
  }
};
const handleEditListing = (listing) => {
  setListingForm({
    title: listing.title,
    description: listing.description || '',
    price: listing.price,
    originalPrice: listing.originalPrice || '',
    quantity: listing.quantity,
    expiryDate: listing.expiryDate
      ? listing.expiryDate.split('T')[0]
      : ''
  });

  setEditingId(listing._id);
  setListingMessage('');
};

const handleDeleteListing = async (id) => {
  if (!window.confirm('Are you sure you want to delete this listing?')) {
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:3000/api/food-listings/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not delete listing.');
    }

    setListingMessage(data.message);
    fetchListings();
  } catch (error) {
    setListingMessage(error.message);
  }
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
<<<<<<< HEAD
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
                className={currentPage === 'profiles' ? 'active' : ''}
                onClick={() => setCurrentPage('profiles')}
              >
                Manage Profiles
              </button>
              <button type="button" onClick={handleLogout}>
                Log Out
              </button>
            </nav>

            {currentPage === 'profiles' ? (
              <ProfilePage
                token={token}
                user={user}
                onUserUpdate={(updatedUser) => setUser(updatedUser)}
              />
            ) : (
              <>
                <h3>Welcome, {user.name}!</h3>
                <p>You are successfully logged in to Nema.</p>
              </>
            )}
=======
            <h3>Welcome, {user.name}!</h3>
            <p>You are successfully logged in to Nema.</p>
            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
            <h2>Manage Food Listings</h2>
<p>Create and manage your surplus food bundles.</p>

<form onSubmit={handleListingSubmit} className="listing-form">
  <label>
    Food Bundle Title
    <input
      type="text"
      name="title"
      value={listingForm.title}
      onChange={handleListingChange}
      placeholder="e.g. Bakery Surprise Bundle"
      required
    />
  </label>

  <label>
    Description
    <textarea
      name="description"
      value={listingForm.description}
      onChange={handleListingChange}
      placeholder="Describe the food bundle"
    />
  </label>

  <label>
    Discounted Price (EGP)
    <input
      type="number"
      name="price"
      value={listingForm.price}
      onChange={handleListingChange}
      min="0"
      required
    />
  </label>

  <label>
    Original Price (EGP)
    <input
      type="number"
      name="originalPrice"
      value={listingForm.originalPrice}
      onChange={handleListingChange}
      min="0"
    />
  </label>

  <label>
    Available Quantity
    <input
      type="number"
      name="quantity"
      value={listingForm.quantity}
      onChange={handleListingChange}
      min="0"
      required
    />
  </label>

  <label>
    Expiry Date
    <input
      type="date"
      name="expiryDate"
      value={listingForm.expiryDate}
      onChange={handleListingChange}
    />
  </label>

  <button type="submit">
    {editingId ? 'Update Listing' : 'Add Food Listing'}
  </button>
</form>

{listingMessage && (
  <p className="status-message">{listingMessage}</p>
)}

<h3>Your Food Listings</h3>

{listingLoading ? (
  <p>Loading listings...</p>
) : listings.length === 0 ? (
  <p>You have no food listings yet.</p>
) : (
  <div className="listing-grid">
    {listings.map((listing) => (
      <div className="listing-card" key={listing._id}>
        <h3>{listing.title}</h3>
        <p>{listing.description}</p>
        <p>Price: {listing.price} EGP</p>
        <p>Original Price: {listing.originalPrice || 'N/A'} EGP</p>
        <p>Quantity: {listing.quantity}</p>

        <button
          type="button"
          onClick={() => handleEditListing(listing)}
        >
          Edit
        </button>

        <button
          type="button"
          onClick={() => handleDeleteListing(listing._id)}
        >
          Delete
        </button>
      </div>
    ))}
  </div>
)}
>>>>>>> 6344cf0 (Implement food listing management CRUD)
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
                    <span className="field-error">{errors.name}</span>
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
                  <span className="field-error">{errors.email}</span>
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
                  <span className="field-error">{errors.password}</span>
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