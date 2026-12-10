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
    <div className="browse-bundles">
      <h3>Browse Food Bundles</h3>

      <input
        type="text"
        placeholder="Search bakeries, meals, or bundles..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: '100%', marginBottom: '1rem', padding: '0.6rem' }}
      />

      {status.text && (
        <p className={`status-message ${status.type}`}>{status.text}</p>
      )}

      {loading ? (
        <p>Loading available food bundles...</p>
      ) : filteredBundles.length === 0 ? (
        <p>No food bundles available right now. Check back soon!</p>
      ) : (
        <div className="bundle-list" style={{ display: 'grid', gap: '1rem' }}>
          {filteredBundles.map((bundle) => (
            <div
              key={bundle._id}
              className="bundle-card"
              style={{
                border: '1px solid #d9e2dc',
                borderRadius: '10px',
                padding: '1rem',
                textAlign: 'left',
              }}
            >
              <h4 style={{ margin: '0 0 0.25rem 0' }}>
                {bundle.title || bundle.name || 'Surplus Food Bundle'}
              </h4>
              {bundle.business?.businessName && (
                <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>
                  {bundle.business.businessName}
                  {bundle.business.address ? ` — ${bundle.business.address}` : ''}
                </p>
              )}
              {bundle.description && <p>{bundle.description}</p>}
              <p>
                <strong>Price:</strong> {bundle.price ?? bundle.discountedPrice ?? 0} EGP
                {' | '}
                <strong>Available:</strong> {bundle.quantity}
              </p>
              {bundle.pickupTime && (
                <p>
                  <strong>Pickup Time:</strong> {bundle.pickupTime}
                </p>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.75rem' }}>
                <input
                  type="number"
                  min="1"
                  max={bundle.quantity}
                  value={quantities[bundle._id] || 1}
                  onChange={(e) =>
                    setQuantities({ ...quantities, [bundle._id]: e.target.value })
                  }
                  style={{ width: '70px', padding: '0.4rem' }}
                />
                <button
                  type="button"
                  disabled={reservingId === bundle._id}
                  onClick={() => handleReserve(bundle._id)}
                >
                  {reservingId === bundle._id ? 'Reserving...' : 'Reserve Bundle'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseBundlesPage;