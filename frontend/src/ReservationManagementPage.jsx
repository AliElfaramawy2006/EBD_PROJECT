
import { useEffect, useState } from 'react';

function ReservationManagementPage({ token }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const loadReservations = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        'http://localhost:3000/api/reservations/incoming',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load reservations.');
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
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError('');

      const response = await fetch(
        `http://localhost:3000/api/reservations/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update reservation.');
      }

      await loadReservations();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const getActions = (reservation) => {
    const busy = updatingId === reservation._id;

    switch (reservation.status) {
      case 'pending':
        return (
          <>
            <button disabled={busy} onClick={() => updateStatus(reservation._id, 'confirmed')}>
              Confirm
            </button>
            <button disabled={busy} onClick={() => updateStatus(reservation._id, 'cancelled')}>
              Cancel
            </button>
          </>
        );

      case 'confirmed':
        return (
          <>
            <button disabled={busy} onClick={() => updateStatus(reservation._id, 'ready_for_pickup')}>
              Ready for Pickup
            </button>
            <button disabled={busy} onClick={() => updateStatus(reservation._id, 'cancelled')}>
              Cancel
            </button>
          </>
        );

      case 'ready_for_pickup':
        return (
          <button disabled={busy} onClick={() => updateStatus(reservation._id, 'collected')}>
            Mark Collected
          </button>
        );

      default:
        return <span>No actions available</span>;
    }
  };

  if (loading) return <p>Loading reservations...</p>;

  return (
    <section className="reservation-management">
      <h2>Manage Reservations</h2>
      <p>View incoming orders and manage customer pickup status.</p>

      <button onClick={loadReservations}>Refresh</button>

      {error && <p className="status-message error">{error}</p>}

      {reservations.length === 0 ? (
        <p>No incoming reservations found.</p>
      ) : (
        <div className="reservation-list">
          {reservations.map((reservation) => (
            <article className="reservation-card" key={reservation._id}>
              <h3>{reservation.foodListing?.title || 'Food Bundle'}</h3>
              <p>Customer: {reservation.user?.name || reservation.user?.email || 'Unknown'}</p>
              <p>Quantity: {reservation.quantity}</p>
              <p>Status: {reservation.status.replace(/_/g, ' ')}</p>
              <div className="reservation-actions">
                {getActions(reservation)}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ReservationManagementPage;
