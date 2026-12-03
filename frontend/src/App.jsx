
import { useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:3000/api/auth';

const foodBundles = [
  {
    id: 1,
    title: 'Bakery Surprise Bundle',
    description: 'Fresh bread, croissants, and pastries.',
    originalPrice: 150,
    price: 75,
    quantity: 5
  },
  {
    id: 2,
    title: 'Fresh Market Box',
    description: 'A selection of fresh fruits and vegetables.',
    originalPrice: 200,
    price: 100,
    quantity: 3
  },
  {
    id: 3,
    title: 'Cafe Delight Bundle',
    description: 'Sandwiches, snacks, and baked treats.',
    originalPrice: 180,
    price: 90,
    quantity: 4
  }
];

function App() {
  const [mode, setMode] = useState('register');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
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
      setMessage(data.message || 'Success!');
      setFormData({ name: '', email: '', password: '' });
    } catch (error) {
      setMessage(error.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setMessage('You have logged out successfully.');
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

        {/* How Nema Works Section */}
        <section className="how-it-works">
          <h2>How Nema Works</h2>

          <p>
            Saving food has never been easier. Just three simple steps!
          </p>

          <div className="steps-container">
            <div className="step">
              <h3>1. Discover</h3>
              <p>
                Explore nearby bakeries, cafes, and supermarkets
                offering surplus food at discounted prices.
              </p>
            </div>

            <div className="step">
              <h3>2. Reserve</h3>
              <p>
                Choose your favorite food bundle and reserve it
                easily through Nema.
              </p>
            </div>

            <div className="step">
              <h3>3. Pick Up</h3>
              <p>
                Visit the store, collect your food, enjoy your
                savings, and help reduce food waste.
              </p>
            </div>
          </div>
        </section>

        {/* Food Bundles Section */}
        <section className="food-bundles">
          <h2>Available Food Bundles</h2>

          <p className="bundles-intro">
            Discover great food deals and help reduce food waste.
          </p>

          <div className="bundles-container">
            {foodBundles.map((bundle) => (
              <article className="food-card" key={bundle.id}>
                <h3>{bundle.title}</h3>

                <p>{bundle.description}</p>

                <div className="food-prices">
                  <span className="original-price">
                    EGP {bundle.originalPrice}
                  </span>

                  <strong className="discounted-price">
                    EGP {bundle.price}
                  </strong>
                </div>

                <p className="food-quantity">
                  Available quantity: {bundle.quantity}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Authentication Section */}
        {user ? (
          <div className="welcome-section">
            <h3>Welcome, {user.name}!</h3>

            <p>You are successfully logged in to Nema.</p>

            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
          </div>
        ) : (
          <>
            <div className="auth-tabs">
              <button
                type="button"
                className={mode === 'register' ? 'active' : ''}
                onClick={() => {
                  setMode('register');
                  setMessage('');
                }}
              >
                Register
              </button>

              <button
                type="button"
                className={mode === 'login' ? 'active' : ''}
                onClick={() => {
                  setMode('login');
                  setMessage('');
                }}
              >
                Login
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <label>
                  Full Name

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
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
                  required
                />
              </label>

              <label>
                Password

                <input
                  type="password"
                  name="password"
                  placeholder="At least 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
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
              <p className="status-message">{message}</p>
            )}
          </>
        )}

        {/* Partner With Nema Section */}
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
