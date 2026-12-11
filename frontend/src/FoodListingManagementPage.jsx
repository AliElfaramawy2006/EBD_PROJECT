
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
      if (!res.ok) throw new Error(data.message || 'Could not create listing.');

      setMessage('Food listing created successfully!');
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

  return (
    <div className="reservation-management">
      <h2>Create Food Listing</h2>
      <form onSubmit={handleSubmit}>
        <label>Food Bundle Name
          <input required value={form.title}
            onChange={e => setForm({...form, title:e.target.value})} />
        </label>

        <label>Description
          <textarea value={form.description}
            onChange={e => setForm({...form, description:e.target.value})} />
        </label>

        <label>Discounted Price (EGP)
          <input required type="number" min="0" value={form.price}
            onChange={e => setForm({...form, price:e.target.value})} />
        </label>

        <label>Original Price (EGP)
          <input type="number" min="0" value={form.originalPrice}
            onChange={e => setForm({...form, originalPrice:e.target.value})} />
        </label>

        <label>Available Quantity
          <input required type="number" min="1" value={form.quantity}
            onChange={e => setForm({...form, quantity:e.target.value})} />
        </label>

        <label>Expiry Date
          <input type="date" value={form.expiryDate}
            onChange={e => setForm({...form, expiryDate:e.target.value})} />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Food Listing'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <h3>My Food Listings</h3>
      {listings.map(item => (
        <div key={item._id} className="reservation-card">
          <strong>{item.title}</strong>
          <p>Price: {item.price} EGP | Quantity: {item.quantity}</p>
        </div>
      ))}
    </div>
  );
}

export default FoodListingManagementPage;
