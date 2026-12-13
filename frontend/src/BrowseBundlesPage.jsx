import { useEffect, useState } from 'react';

const RESERVATIONS_API = 'http://localhost:3000/api/reservations';

function BrowseBundlesPage({ token }) {
  const [bundles, setBundles] = useState([]);
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [reservingId, setReservingId] = useState(null);
  const [status, setStatus] = useState({ text: '', type: '' });

  const fetchBundles = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${RESERVATIONS_API}/bundles`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not load bundles.');
      setBundles(data.bundles || []);
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBundles();
  }, []);

  const handleReserve = async (bundleId) => {
    setReservingId(bundleId);
    setStatus({ text: '', type: '' });

    try {
      const qty = Number(quantities[bundleId] || 1);
      const res = await fetch(RESERVATIONS_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          foodListingId: bundleId,
          quantity: qty,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reservation failed.');

      setStatus({ text: data.message, type: 'success' });
      fetchBundles(); // Refresh remaining quantities
    } catch (err) {
      setStatus({ text: err.message, type: 'error' });
    } finally {
      setReservingId(null);
    }
  };

  const filteredBundles = bundles.filter((b) => {
    const title = (b.title || b.name || '').toLowerCase();
    const desc = (b.description || '').toLowerCase();
    const query = search.toLowerCase();
    return title.includes(query) || desc.includes(query);
  });

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h1>Browse bundles</h1>
          <p>Surplus food from shops near you, at a fraction of the price.</p>
        </div>
      </header>

      <input
        type="search"
        className="search wide"
        placeholder="Search bakeries, meals or bundles"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search bundles"
      />

      {status.text && (
        <p className={`status-message ${status.type}`}>{status.text}</p>
      )}

      {loading ? (
        <div className="bundle-grid">
          {[0, 1, 2].map((i) => <div className="skeleton tall" key={i} />)}
        </div>
      ) : filteredBundles.length === 0 ? (
        <div className="empty">
          <h3>{search ? 'No bundles match your search' : 'No bundles right now'}</h3>
          <p>{search ? 'Try another word, like bread or cake.' : 'Shops usually post near closing time. Check back this evening.'}</p>
        </div>
      ) : (
        <div className="bundle-grid">
          {filteredBundles.map((bundle) => {
            const price = bundle.price ?? bundle.discountedPrice ?? 0;
            const original = bundle.originalPrice;
            const off = original && original > price ? Math.round((1 - price / original) * 100) : null;
            return (
              <article key={bundle._id} className="bundle-card">
                {off && <span className="discount">−{off}%</span>}
                <h3>{bundle.title || bundle.name || 'Surplus food bundle'}</h3>
                {bundle.business?.businessName && (
                  <p className="bundle-shop">
                    {bundle.business.businessName}
                    {bundle.business.address ? `, ${bundle.business.address}` : ''}
                  </p>
                )}
                {bundle.description && <p className="bundle-desc">{bundle.description}</p>}

                <div className="bundle-price">
                  <strong>{price} EGP</strong>
                  {off && <s>{original} EGP</s>}
                </div>
                <p className="bundle-left">
                  {bundle.quantity} left
                  {bundle.expiryDate && ` · pick up by ${new Date(bundle.expiryDate).toLocaleDateString()}`}
                </p>

                <div className="bundle-reserve">
                  <label className="qty">
                    <span className="sr-only">Quantity</span>
                    <input
                      type="number"
                      min="1"
                      max={bundle.quantity}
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
                    onClick={() => handleReserve(bundle._id)}
                  >
                    {reservingId === bundle._id ? 'Reserving...' : 'Reserve'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default BrowseBundlesPage;