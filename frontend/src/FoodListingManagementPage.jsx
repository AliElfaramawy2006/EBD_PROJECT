
import { useEffect, useState } from 'react';

const API = 'http://localhost:3000/api/food-listings';

function FoodListingManagementPage({ token }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    originalPrice: '',
    quantity: '',
    expiryDate: '',
  });
  const [listings, setListings] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const loadListings = async () => {
    try {
      const res = await fetch(`${API}/my`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not load listings.');
      setListings(data.listings || []);
    } catch (err) {
      setMessage(err.message);
    }
  };

  useEffect(() => {
    loadListings();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          originalPrice: Number(form.originalPrice),
          quantity: Number(form.quantity),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not add the product.');

      setMessage('Product listing created successfully!');
      setForm({
        title: '',
        description: '',
        price: '',
        originalPrice: '',
        quantity: '',
        expiryDate: '',
      });
      await loadListings();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isError = message && !message.toLowerCase().includes('success');

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h1>Manage Product Listings</h1>
          <p>Add the products you didn&apos;t sell today so nearby customers can send you purchase requests.</p>
        </div>
      </header>

      <div className="split">
        <form className="panel form" onSubmit={handleSubmit}>
          <h2>New product</h2>
          <label className="field">
            <span>Product name</span>
            <input required placeholder="e.g. Evening bread box" value={form.title}
              onChange={e => setForm({...form, title:e.target.value})} />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea rows="3" placeholder="What's inside?" value={form.description}
              onChange={e => setForm({...form, description:e.target.value})} />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Your price (EGP)</span>
              <input required type="number" min="0" value={form.price}
                onChange={e => setForm({...form, price:e.target.value})} />
            </label>
            <label className="field">
              <span>Original price (EGP)</span>
              <input type="number" min="0" value={form.originalPrice}
                onChange={e => setForm({...form, originalPrice:e.target.value})} />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Quantity</span>
              <input required type="number" min="1" value={form.quantity}
                onChange={e => setForm({...form, quantity:e.target.value})} />
            </label>
            <label className="field">
              <span>Pick up by</span>
              <input type="date" value={form.expiryDate}
                onChange={e => setForm({...form, expiryDate:e.target.value})} />
            </label>
          </div>

          <button type="submit" className="btn-primary wide" disabled={loading}>
            {loading ? 'Adding...' : 'Add product'}
          </button>

          {message && (
            <p className={`status-message ${isError ? 'error' : 'success'}`}>{message}</p>
          )}
        </form>

        <div className="listing-list">
          <h2>My products <span className="col-count">{listings.length}</span></h2>
          {listings.length === 0 ? (
            <div className="empty small">
              <p>Products you add will show here.</p>
            </div>
          ) : (
            listings.map(item => (
              <article key={item._id} className="listing-row">
                <div>
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                </div>
                <div className="listing-meta">
                  <strong>{item.price} EGP</strong>
                  {item.originalPrice > item.price && <s>{item.originalPrice} EGP</s>}
                  <span className={`stock${item.quantity === 0 ? ' out' : ''}`}>
                    {item.quantity === 0 ? 'Sold out' : `${item.quantity} left`}
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default FoodListingManagementPage;
