import { useEffect, useState } from 'react';
import { apiRequest, formatDeadline, FOOD_CATEGORIES } from './api';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Bakery',
  originalPrice: '',
  discountedPrice: '',
  quantityAvailable: '',
  pickupAddress: '',
  pickupDeadline: '',
};

const STATUS_TEXT = {
  AVAILABLE: 'Available',
  SOLD_OUT: 'Sold out',
  EXPIRED: 'Expired',
};

// Converts a date to the value format of <input type="datetime-local">
const toLocalInput = (date) => {
  const d = new Date(date);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
};

function FoodListingManagementPage({ token, onOpenProfile }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState({ text: '', type: '' });
  const [saving, setSaving] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [needsProfile, setNeedsProfile] = useState(false);
  const [businessAddress, setBusinessAddress] = useState('');

  const loadListings = async () => {
    try {
      const data = await apiRequest('/food-listings/my', { token });
      setListings(data.listings || []);
      setNeedsProfile(false);
    } catch (err) {
      if (err.message.toLowerCase().includes('business profile')) {
        setNeedsProfile(true);
      } else {
        setStatus({ text: err.message, type: 'error' });
      }
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadListings();
    apiRequest('/profile/business', { token })
      .then((data) => {
        if (data.business?.address) {
          setBusinessAddress(data.business.address);
          setForm((f) => (f.pickupAddress ? f : { ...f, pickupAddress: data.business.address }));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, pickupAddress: businessAddress });
    setEditingId(null);
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setStatus({ text: '', type: '' });
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      originalPrice: item.originalPrice,
      discountedPrice: item.discountedPrice,
      quantityAvailable: item.quantityAvailable,
      pickupAddress: item.pickupAddress,
      pickupDeadline: toLocalInput(item.pickupDeadline),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ text: '', type: '' });

    if (Number(form.discountedPrice) > Number(form.originalPrice)) {
      setStatus({ text: 'Discounted price must be lower than the original price.', type: 'error' });
      return;
    }
    if (!editingId && new Date(form.pickupDeadline) <= new Date()) {
      setStatus({ text: 'Pickup deadline must be in the future.', type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const body = {
        ...form,
        originalPrice: Number(form.originalPrice),
        discountedPrice: Number(form.discountedPrice),
        quantityAvailable: Number(form.quantityAvailable),
        pickupDeadline: new Date(form.pickupDeadline).toISOString(),
      };
      const data = await apiRequest(
        editingId ? `/food-listings/${editingId}` : '/food-listings',
        { token, method: editingId ? 'PUT' : 'POST', body }
      );
      setStatus({ text: data.message, type: 'success' });
      resetForm();
      await loadListings();
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;

    setDeletingId(item._id);
    setStatus({ text: '', type: '' });
    try {
      const data = await apiRequest(`/food-listings/${item._id}`, { token, method: 'DELETE' });
      setStatus({ text: data.message, type: 'success' });
      if (editingId === item._id) resetForm();
      await loadListings();
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setDeletingId(null);
    }
  };

  if (needsProfile) {
    return (
      <section className="page">
        <header className="page-head">
          <div>
            <h1>My food listings</h1>
            <p>Create, edit and delete your surplus food bundles.</p>
          </div>
        </header>
        <div className="empty">
          <h3>Add your business profile first</h3>
          <p>Customers need your shop name, address and phone number before you can list food.</p>
          <button type="button" className="btn-primary empty-action" onClick={onOpenProfile}>
            Create business profile
          </button>
        </div>
      </section>
    );
  }

  const off =
    Number(form.originalPrice) > 0 && Number(form.discountedPrice) >= 0 && form.discountedPrice !== ''
      ? Math.round((1 - Number(form.discountedPrice) / Number(form.originalPrice)) * 100)
      : null;

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h1>My food listings</h1>
          <p>Create, edit and delete the surplus food bundles customers can reserve.</p>
        </div>
      </header>

      <div className="split">
        <form className={`panel form${editingId ? ' editing' : ''}`} onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit bundle' : 'New bundle'}</h2>

          <label className="field">
            <span>Bundle name</span>
            <input required placeholder="e.g. Evening bread box" value={form.title} onChange={update('title')} />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea required rows="3" placeholder="What's inside?" value={form.description} onChange={update('description')} />
          </label>

          <label className="field">
            <span>Category</span>
            <select required value={form.category} onChange={update('category')}>
              {FOOD_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <div className="field-row">
            <label className="field">
              <span>Original price (EGP)</span>
              <input required type="number" min="0" step="0.01" value={form.originalPrice} onChange={update('originalPrice')} />
            </label>
            <label className="field">
              <span>
                Discounted price (EGP)
                {off !== null && off > 0 && <em className="off-hint"> −{off}%</em>}
              </span>
              <input required type="number" min="0" step="0.01" value={form.discountedPrice} onChange={update('discountedPrice')} />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Quantity available</span>
              <input required type="number" min="0" step="1" value={form.quantityAvailable} onChange={update('quantityAvailable')} />
            </label>
            <label className="field">
              <span>Pickup deadline</span>
              <input required type="datetime-local" value={form.pickupDeadline} onChange={update('pickupDeadline')} />
            </label>
          </div>

          <label className="field">
            <span>Pickup address</span>
            <input required placeholder="Street, district, city" value={form.pickupAddress} onChange={update('pickupAddress')} />
          </label>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Publish bundle'}
            </button>
            {editingId && (
              <button type="button" className="btn-ghost" onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </div>

          {status.text && <p className={`status-message ${status.type}`}>{status.text}</p>}
        </form>

        <div className="listing-list">
          <h2>Published bundles <span className="col-count">{listings.length}</span></h2>

          {loadingList ? (
            <div className="skeleton" />
          ) : listings.length === 0 ? (
            <div className="empty small">
              <p>Your published bundles will show here.</p>
            </div>
          ) : (
            listings.map((item) => (
              <article key={item._id} className={`listing-row${editingId === item._id ? ' is-editing' : ''}`}>
                <div className="listing-main">
                  <div className="listing-title">
                    <h3>{item.title}</h3>
                    <span className={`stock stock-${item.status}`}>{STATUS_TEXT[item.status]}</span>
                  </div>
                  <p>{item.description}</p>
                  <p className="listing-sub">
                    {item.category} · {item.quantityAvailable} left · pick up by {formatDeadline(item.pickupDeadline)}
                  </p>
                  <p className="listing-sub">{item.pickupAddress}</p>
                </div>
                <div className="listing-meta">
                  <strong>{item.discountedPrice} EGP</strong>
                  <s>{item.originalPrice} EGP</s>
                  <div className="row-actions">
                    <button type="button" className="btn-ghost small" onClick={() => startEdit(item)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-danger-ghost small"
                      disabled={deletingId === item._id}
                      onClick={() => handleDelete(item)}
                    >
                      {deletingId === item._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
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
