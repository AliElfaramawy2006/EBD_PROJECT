import { useEffect, useState } from 'react';
import { apiRequest, formatDeadline, FOOD_CATEGORIES, CATEGORY_LABELS } from './api';

// One photo per food category (files in frontend/public/images)
// size/pos zoom into part of a photo (desserts = the croissant basket in hero.jpg)
const CATEGORY_PHOTOS = {
  bakery: { src: '/images/bakery.jpg' },
  meals: { src: '/images/meals.jpg' },
  desserts: { src: '/images/desserts.jpg' },
};

// Words in the bundle name pick a better photo than the category alone
const TITLE_PHOTOS = [
  { words: ['croissant', 'pastry', 'pastries'], photo: { src: '/images/hero.jpg', size: '360%', pos: '100% 60%' } },
  { words: ['cake', 'basbousa', 'dessert'], photo: { src: '/images/desserts.jpg' } },
  { words: ['bread', 'loaf', 'baladi', 'fino'], photo: { src: '/images/bakery.jpg' } },
  { words: ['koshari'], photo: { src: '/images/meals.jpg' } },
];

const photoFor = (bundle) => {
  const title = (bundle.title || '').toLowerCase();
  const match = TITLE_PHOTOS.find((rule) => rule.words.some((word) => title.includes(word)));
  return match ? match.photo : CATEGORY_PHOTOS[bundle.category?.toLowerCase()];
};

function BrowseBundlesPage({ token, user, isGuest = false, onLoginRequired }) {
  const [bundles, setBundles] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', maxPrice: '', location: '' });
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [reservingId, setReservingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState({ text: '', type: '' });
  const [confirmation, setConfirmation] = useState(null);

  const canReserve = user?.role !== 'BUSINESS';

  const fetchBundles = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([key, value]) => {
        if (String(value).trim()) params.set(key, String(value).trim());
      });
      const data = await apiRequest(`/food-listings?${params.toString()}`);
      setBundles(data.listings || []);
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Refetch shortly after the filters stop changing
  useEffect(() => {
    const timer = setTimeout(() => fetchBundles(filters), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const updateFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  const handleReserve = async (bundle) => {
    const qty = Number(quantities[bundle._id] || 1);
    setReservingId(bundle._id);
    setStatus({ text: '', type: '' });
    setConfirmation(null);

    try {
      const data = await apiRequest('/reservations', {
        token,
        method: 'POST',
        body: { foodListingId: bundle._id, quantity: qty },
      });
      setConfirmation(data.reservation);
      setSelected(null);
      fetchBundles();
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setReservingId(null);
    }
  };

  const hasFilters = Object.values(filters).some((v) => String(v).trim());

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h1>Browse food bundles</h1>
          <p>
            {isGuest
              ? 'You are browsing as a guest. Log in or register for free to reserve a bundle.'
              : 'Surplus food from shops near you. Reserve it and pick it up before the deadline.'}
          </p>
        </div>
      </header>

      <div className="filters">
        <label className="field">
          <span>Search</span>
          <input
            type="search"
            placeholder="Bread, koshari, pastries…"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
          />
        </label>
        <label className="field">
          <span>Category</span>
          <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
            <option value="">All categories</option>
            {FOOD_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Max price (EGP)</span>
          <input
            type="number"
            min="0"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
          />
        </label>
        <label className="field">
          <span>Area</span>
          <input
            type="text"
            placeholder="e.g. Zamalek"
            value={filters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
          />
        </label>
        {hasFilters && (
          <button
            type="button"
            className="btn-ghost clear-filters"
            onClick={() => setFilters({ search: '', category: '', maxPrice: '', location: '' })}
          >
            Clear filters
          </button>
        )}
      </div>

      {confirmation && (
        <div className="confirmation" role="status">
          <div>
            <h3>Reservation confirmed: #{confirmation._id.slice(-5).toUpperCase()}</h3>
            <p>
              {confirmation.quantity} × {confirmation.foodListing?.title} for{' '}
              <strong>{confirmation.totalPrice} EGP</strong>. Pick it up at{' '}
              {confirmation.foodListing?.pickupAddress} before{' '}
              {formatDeadline(confirmation.foodListing?.pickupDeadline)}. The shop will
              confirm it soon. Follow it in My reservations.
            </p>
          </div>
          <button type="button" className="btn-ghost small" onClick={() => setConfirmation(null)}>
            Close
          </button>
        </div>
      )}

      {status.text && <p className={`status-message ${status.type}`}>{status.text}</p>}

      {loading && bundles.length === 0 ? (
        <div className="bundle-grid">
          {[0, 1, 2].map((i) => <div className="skeleton tall" key={i} />)}
        </div>
      ) : bundles.length === 0 ? (
        <div className="empty">
          <h3>{hasFilters ? 'No bundles match these filters' : 'No bundles right now'}</h3>
          <p>
            {hasFilters
              ? 'Try a higher price or a different area.'
              : 'Shops usually post near closing time. Check back this evening.'}
          </p>
        </div>
      ) : (
        <div className="bundle-grid">
          {bundles.map((bundle) => {
            const off =
              bundle.originalPrice > bundle.discountedPrice
                ? Math.round((1 - bundle.discountedPrice / bundle.originalPrice) * 100)
                : null;
            const isOpen = selected === bundle._id;

            return (
              <article key={bundle._id} className={`bundle-card${isOpen ? ' open' : ''}`}>
                {photoFor(bundle) ? (
                  <div
                    className="bundle-photo"
                    role="img"
                    aria-label={bundle.title}
                    style={{
                      backgroundImage: `url(${photoFor(bundle).src})`,
                      backgroundSize: photoFor(bundle).size || 'cover',
                      backgroundPosition: photoFor(bundle).pos || 'center',
                    }}
                  />
                ) : (
                  <div className="bundle-photo bundle-photo-empty" aria-hidden="true">
                    <span>{bundle.category}</span>
                  </div>
                )}
                {off && <span className="discount">−{off}%</span>}
                <span className="bundle-category">{bundle.category}</span>
                <h3>{bundle.title}</h3>
                {bundle.business?.businessName && (
                  <p className="bundle-shop">
                    {bundle.business.businessName}
                    {bundle.business.category ? ` · ${CATEGORY_LABELS[bundle.business.category]}` : ''}
                  </p>
                )}

                <div className="bundle-price">
                  <strong>{bundle.discountedPrice} EGP</strong>
                  {off && <s>{bundle.originalPrice} EGP</s>}
                </div>

                <dl className="bundle-facts">
                  <div>
                    <dt>Pickup at</dt>
                    <dd>{bundle.pickupAddress}</dd>
                  </div>
                  <div>
                    <dt>Pick up before</dt>
                    <dd>{formatDeadline(bundle.pickupDeadline)}</dd>
                  </div>
                  <div>
                    <dt>Available</dt>
                    <dd>{bundle.quantityAvailable} left</dd>
                  </div>
                </dl>

                {isOpen && (
                  <div className="bundle-details">
                    <p>{bundle.description}</p>
                    {bundle.business?.phone && (
                      <p className="muted">Shop phone: {bundle.business.phone}</p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className="link-button"
                  onClick={() => setSelected(isOpen ? null : bundle._id)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? 'Hide details' : 'View details'}
                </button>

                {isGuest && (
                  <button type="button" className="btn-primary wide" onClick={onLoginRequired}>
                    Log in to reserve
                  </button>
                )}

                {canReserve && !isGuest && (
                  <div className="bundle-reserve">
                    <label className="qty">
                      <span className="sr-only">Quantity</span>
                      <input
                        type="number"
                        min="1"
                        max={bundle.quantityAvailable}
                        value={quantities[bundle._id] || 1}
                        onChange={(e) =>
                          setQuantities({ ...quantities, [bundle._id]: e.target.value })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={reservingId === bundle._id}
                      onClick={() => handleReserve(bundle)}
                    >
                      {reservingId === bundle._id ? 'Reserving...' : 'Reserve bundle'}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default BrowseBundlesPage;
