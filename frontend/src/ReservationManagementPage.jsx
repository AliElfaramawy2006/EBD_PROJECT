import { useEffect, useState } from 'react';

const API = 'http://localhost:3000/api/reservations';

// The pickup journey, in order
const STAGES = [
  { id: 'pending', label: 'New', hint: 'Waiting for you to confirm' },
  { id: 'confirmed', label: 'Confirmed', hint: 'Being prepared' },
  { id: 'ready_for_pickup', label: 'Ready', hint: 'Waiting for the customer' },
  { id: 'collected', label: 'Collected', hint: 'Handed over' },
];

const STATUS_LABEL = {
  pending: 'New',
  confirmed: 'Confirmed',
  ready_for_pickup: 'Ready for pickup',
  collected: 'Collected',
  completed: 'Collected',
  cancelled: 'Cancelled',
};

// What the shop can do next at each stage
const NEXT_ACTION = {
  pending: { status: 'confirmed', label: 'Confirm request' },
  confirmed: { status: 'ready_for_pickup', label: 'Mark ready' },
  ready_for_pickup: { status: 'collected', label: 'Mark collected' },
};

const CAN_CANCEL = ['pending', 'confirmed'];

const orderCode = (id = '') => id.slice(-5).toUpperCase();

const timeAgo = (date) => {
  if (!date) return '';
  const minutes = Math.round((Date.now() - new Date(date).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(date).toLocaleDateString();
};

function ProgressTrack({ status }) {
  if (status === 'cancelled') {
    return <p className="track-cancelled">This request was cancelled and the quantity returned to your product.</p>;
  }
  const normalized = status === 'completed' ? 'collected' : status;
  const current = STAGES.findIndex((s) => s.id === normalized);

  return (
    <ol className="track" aria-label={`Progress: ${STATUS_LABEL[status]}`}>
      {STAGES.map((stage, i) => (
        <li
          key={stage.id}
          className={i < current ? 'done' : i === current ? 'current' : ''}
        >
          <span className="track-dot" aria-hidden="true" />
          <span className="track-label">{stage.label}</span>
        </li>
      ))}
    </ol>
  );
}

function ReservationTicket({ reservation, busy, justChanged, onUpdate }) {
  const { status } = reservation;
  const next = NEXT_ACTION[status];
  const price = reservation.foodListing?.price;
  const total = reservation.totalPrice ?? (price != null ? price * reservation.quantity : null);
  const customer = reservation.user?.name || reservation.user?.email || 'Customer';

  return (
    <article className={`ticket status-${status}${justChanged ? ' just-changed' : ''}`}>
      <header className="ticket-head">
        <span className="ticket-code">#{orderCode(reservation._id)}</span>
        <span className={`badge badge-${status}`}>{STATUS_LABEL[status] || status}</span>
      </header>

      <div className="ticket-body">
        <h3>{reservation.foodListing?.title || 'Product'}</h3>
        <p className="ticket-customer">
          <span className="avatar small" aria-hidden="true">{customer.charAt(0).toUpperCase()}</span>
          <span>
            {customer}
            {reservation.user?.email && reservation.user?.name && (
              <small>{reservation.user.email}</small>
            )}
          </span>
        </p>

        <dl className="ticket-facts">
          <div>
            <dt>Qty</dt>
            <dd>{reservation.quantity}</dd>
          </div>
          {total != null && (
            <div>
              <dt>Total</dt>
              <dd>{total} EGP</dd>
            </div>
          )}
          <div>
            <dt>Requested</dt>
            <dd>{timeAgo(reservation.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="ticket-tear" aria-hidden="true" />

      <footer className="ticket-foot">
        <ProgressTrack status={status} />

        {(next || CAN_CANCEL.includes(status)) && (
          <div className="ticket-actions">
            {next && (
              <button
                type="button"
                className="btn-primary"
                disabled={busy}
                onClick={() => onUpdate(reservation._id, next.status)}
              >
                {busy ? 'Saving...' : next.label}
              </button>
            )}
            {CAN_CANCEL.includes(status) && (
              <button
                type="button"
                className="btn-danger-ghost"
                disabled={busy}
                onClick={() => onUpdate(reservation._id, 'cancelled')}
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </footer>
    </article>
  );
}

function ReservationManagementPage({ token }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [changedId, setChangedId] = useState('');
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');

  const loadReservations = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API}/incoming`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load purchase requests.');
      }

      setReservations(data.reservations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const updateStatus = async (id, status) => {
    if (
      status === 'cancelled' &&
      !window.confirm('Cancel this purchase request? The quantity goes back to your product.')
    ) {
      return;
    }

    try {
      setUpdatingId(id);
      setError('');
      setNotice('');

      const response = await fetch(`${API}/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update the purchase request.');
      }

      setReservations((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status } : r))
      );
      setChangedId(id);
      setTimeout(() => setChangedId(''), 1200);
      setNotice(`Request #${orderCode(id)} is now ${STATUS_LABEL[status].toLowerCase()}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const count = (status) =>
    reservations.filter((r) =>
      status === 'collected'
        ? r.status === 'collected' || r.status === 'completed'
        : r.status === status
    ).length;

  const activeCount = count('pending') + count('confirmed') + count('ready_for_pickup');
  const revenue = reservations
    .filter((r) => r.status === 'collected' || r.status === 'completed')
    .reduce((sum, r) => sum + (r.totalPrice ?? (r.foodListing?.price || 0) * r.quantity), 0);

  const query = search.trim().toLowerCase();
  const matchesSearch = (r) =>
    !query ||
    (r.foodListing?.title || '').toLowerCase().includes(query) ||
    (r.user?.name || '').toLowerCase().includes(query) ||
    (r.user?.email || '').toLowerCase().includes(query) ||
    orderCode(r._id).toLowerCase().includes(query.replace('#', ''));

  const searched = reservations.filter(matchesSearch);

  const filters = [
    { id: 'active', label: 'Active', value: activeCount },
    { id: 'pending', label: 'New', value: count('pending') },
    { id: 'confirmed', label: 'Confirmed', value: count('confirmed') },
    { id: 'ready_for_pickup', label: 'Ready', value: count('ready_for_pickup') },
    { id: 'collected', label: 'Collected', value: count('collected') },
    { id: 'cancelled', label: 'Cancelled', value: count('cancelled') },
  ];

  const renderTicket = (r) => (
    <ReservationTicket
      key={r._id}
      reservation={r}
      busy={updatingId === r._id}
      justChanged={changedId === r._id}
      onUpdate={updateStatus}
    />
  );

  const boardColumns = STAGES.slice(0, 3);
  const listForFilter = searched.filter((r) =>
    filter === 'collected'
      ? r.status === 'collected' || r.status === 'completed'
      : r.status === filter
  );

  return (
    <section className="page reservations">
      <header className="page-head">
        <div>
          <h1>Manage Purchase Requests</h1>
          <p>Confirm new requests from customers, get them ready, and hand them over at pickup.</p>
        </div>
        <button type="button" className="btn-ghost" onClick={loadReservations} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      <div className="summary">
        <div className="summary-main">
          <span className="summary-number">{count('pending')}</span>
          <span className="summary-text">
            {count('pending') === 1 ? 'new request needs' : 'new requests need'} your confirmation
          </span>
        </div>
        <div className="summary-side">
          <div>
            <strong>{count('ready_for_pickup')}</strong>
            <span>waiting for pickup</span>
          </div>
          <div>
            <strong>{count('collected')}</strong>
            <span>collected</span>
          </div>
          <div>
            <strong>{revenue} EGP</strong>
            <span>earned from collected requests</span>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-chips" role="tablist" aria-label="Filter by status">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`chip chip-${f.id}${filter === f.id ? ' active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
              <span className="chip-count">{f.value}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          className="search"
          placeholder="Search by product, customer or request #"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search purchase requests"
        />
      </div>

      {error && <p className="status-message error">{error}</p>}
      {notice && <p className="status-message success" role="status">{notice}</p>}

      {loading && reservations.length === 0 ? (
        <div className="board">
          {[0, 1, 2].map((i) => (
            <div className="board-col" key={i}>
              <div className="skeleton" />
              <div className="skeleton" />
            </div>
          ))}
        </div>
      ) : reservations.length === 0 ? (
        <div className="empty">
          <h3>No purchase requests yet</h3>
          <p>
            When a customer sends a purchase request for one of your products,
            it appears here for you to confirm. Add a product in Product Listings to get started.
          </p>
        </div>
      ) : filter === 'active' ? (
        <div className="board">
          {boardColumns.map((stage) => {
            const items = searched.filter((r) => r.status === stage.id);
            return (
              <div className={`board-col col-${stage.id}`} key={stage.id}>
                <div className="board-col-head">
                  <h2>{stage.label}</h2>
                  <span className="col-count">{items.length}</span>
                  <p>{stage.hint}</p>
                </div>
                {items.length === 0 ? (
                  <p className="col-empty">Nothing here right now.</p>
                ) : (
                  items.map(renderTicket)
                )}
              </div>
            );
          })}
        </div>
      ) : listForFilter.length === 0 ? (
        <div className="empty">
          <h3>No {STATUS_LABEL[filter].toLowerCase()} requests</h3>
          <p>Requests move here as you update them.</p>
        </div>
      ) : (
        <div className="ticket-grid">{listForFilter.map(renderTicket)}</div>
      )}
    </section>
  );
}

export default ReservationManagementPage;
