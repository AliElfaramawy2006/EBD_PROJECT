import { useEffect, useState } from 'react';
import { apiRequest, formatDeadline, orderCode } from './api';

const STEPS = [
  { id: 'PENDING', label: 'Reserved' },
  { id: 'CONFIRMED', label: 'Confirmed' },
  { id: 'READY_FOR_PICKUP', label: 'Ready' },
  { id: 'COLLECTED', label: 'Collected' },
];

const STATUS_LABEL = {
  PENDING: 'Waiting for the shop',
  CONFIRMED: 'Confirmed',
  READY_FOR_PICKUP: 'Ready for pickup',
  COLLECTED: 'Collected',
  CANCELLED: 'Cancelled',
};

const NEXT_STEP = {
  PENDING: 'The shop will confirm your reservation soon.',
  CONFIRMED: 'The shop is preparing your bundle.',
  READY_FOR_PICKUP: 'Your bundle is ready. Go and pick it up before the deadline.',
  COLLECTED: 'Enjoy your food.',
  CANCELLED: 'The shop cancelled this reservation.',
};

function MyReservationsPage({ token, onBrowse }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/reservations/my', { token });
      setReservations(data.reservations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const active = reservations.filter((r) => ['PENDING', 'CONFIRMED', 'READY_FOR_PICKUP'].includes(r.status));
  const past = reservations.filter((r) => !active.includes(r));

  const renderCard = (r) => {
    const current = STEPS.findIndex((s) => s.id === r.status);
    return (
      <article key={r._id} className={`ticket status-${r.status}`}>
        <header className="ticket-head">
          <span className="ticket-code">#{orderCode(r._id)}</span>
          <span className={`badge badge-${r.status}`}>{STATUS_LABEL[r.status]}</span>
        </header>
        <div className="ticket-body">
          <h3>{r.foodListing?.title || 'Food bundle (removed)'}</h3>
          {r.business?.businessName && <p className="bundle-shop">{r.business.businessName}</p>}
          <dl className="ticket-facts">
            <div>
              <dt>Qty</dt>
              <dd>{r.quantity}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{r.totalPrice} EGP</dd>
            </div>
            <div>
              <dt>Reserved</dt>
              <dd>{new Date(r.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
          {r.foodListing && (
            <p className="ticket-deadline">
              Pick up at {r.foodListing.pickupAddress}
              <br />
              before {formatDeadline(r.foodListing.pickupDeadline)}
              {r.business?.phone && <><br />Shop phone: {r.business.phone}</>}
            </p>
          )}
        </div>
        <div className="ticket-tear" aria-hidden="true" />
        <footer className="ticket-foot">
          {r.status === 'CANCELLED' ? (
            <p className="track-cancelled">{NEXT_STEP.CANCELLED}</p>
          ) : (
            <>
              <ol className="track" aria-label={`Progress: ${STATUS_LABEL[r.status]}`}>
                {STEPS.map((step, i) => (
                  <li key={step.id} className={i < current ? 'done' : i === current ? 'current' : ''}>
                    <span className="track-dot" aria-hidden="true" />
                    <span className="track-label">{step.label}</span>
                  </li>
                ))}
              </ol>
              <p className="next-step">{NEXT_STEP[r.status]}</p>
            </>
          )}
        </footer>
      </article>
    );
  };

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h1>My reservations</h1>
          <p>Track each reservation from reserved to ready for pickup and collected.</p>
        </div>
        <button type="button" className="btn-ghost" onClick={load} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      {error && <p className="status-message error">{error}</p>}

      {loading && reservations.length === 0 ? (
        <div className="ticket-grid">
          <div className="skeleton tall" />
          <div className="skeleton tall" />
        </div>
      ) : reservations.length === 0 ? (
        <div className="empty">
          <h3>No reservations yet</h3>
          <p>Reserve a food bundle and you can follow its pickup status here.</p>
          <button type="button" className="btn-primary empty-action" onClick={onBrowse}>
            Browse food bundles
          </button>
        </div>
      ) : (
        <>
          <h2 className="section-title">Active <span className="col-count">{active.length}</span></h2>
          {active.length === 0 ? (
            <p className="muted section-empty">No active reservations.</p>
          ) : (
            <div className="ticket-grid">{active.map(renderCard)}</div>
          )}
          {past.length > 0 && (
            <>
              <h2 className="section-title">Past <span className="col-count">{past.length}</span></h2>
              <div className="ticket-grid">{past.map(renderCard)}</div>
            </>
          )}
        </>
      )}
    </section>
  );
}

export default MyReservationsPage;
