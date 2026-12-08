import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function loadParcels() {
      try {
        const result = await apiRequest('/parcels/my', { token });
        if (active) setParcels(result.parcels);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadParcels();
    return () => { active = false; };
  }, [token, logout, navigate]);

  const visibleParcels = useMemo(
    () => filter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === filter),
    [parcels, filter]
  );

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    try {
      const result = await apiRequest(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((current) => current.map((item) => item._id === result.parcel._id ? result.parcel : item));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(requestError.message);
      }
    }
  }

  return (
    <main className="page-wrap">
      <div className="page-heading heading-with-action">
        <div><p className="eyebrow">YOUR DELIVERIES</p><h1>My parcels</h1><p>Track every delivery in one place.</p></div>
        <label className="filter-label">Filter status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            {['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {loading && <p className="notice">Loading your parcels…</p>}
      {error && <p className="inline-error" role="alert">{error}</p>}
      {!loading && !error && visibleParcels.length === 0 && (
        <section className="empty-state"><span className="empty-icon">↗</span><h2>No parcels here yet</h2><p>When you book a parcel, its tracking details will show up here.</p></section>
      )}
      <div className="parcel-grid">
        {visibleParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={cancelParcel}
          />
        ))}
      </div>
    </main>
  );
}
