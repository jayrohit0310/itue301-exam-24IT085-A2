import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const weight = Number(form.weightKg);
  const estimate = weight > 0
    ? Math.round((50 + 20 * weight) * (form.serviceType === 'express' ? 1.5 : 1))
    : 0;

  useEffect(() => {
    let active = true;
    apiRequest('/hubs')
      .then((result) => { if (active) setHubs(result.hubs.filter((hub) => hub.isOperational)); })
      .catch((requestError) => {
        if (requestError.status === 401) logout();
        if (active) setError('Unable to load hubs. Please try again.');
      })
      .finally(() => { if (active) setLoadingHubs(false); });
    return () => { active = false; };
  }, [logout]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    try {
      const result = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({
          ...form,
          weightKg: Number(form.weightKg)
        })
      });
      setTrackingId(result.parcel.trackingId);
      setForm({ ...form, destinationCity: '', weightKg: '' });
    } catch (requestError) {
      if (requestError.status === 401) logout();
      setError(requestError.message);
    }
  }

  return (
    <main className="page-wrap">
      <div className="page-heading">
        <p className="eyebrow">SEND SOMETHING GOOD</p>
        <h1>Book a parcel</h1>
        <p>Choose an operational hub and tell us where your parcel is going.</p>
      </div>
      <section className="panel form-panel">
        <form onSubmit={submit} className="form-stack">
          <label>Origin hub
            <select name="originHubId" value={form.originHubId} onChange={update} required disabled={loadingHubs}>
              <option value="">{loadingHubs ? 'Loading hubs…' : 'Select a hub'}</option>
              {hubs.map((hub) => <option value={hub._id} key={hub._id}>{hub.name} · {hub.city}</option>)}
            </select>
          </label>
          <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={update} required /></label>
          <div className="form-row">
            <label>Weight (kg)<input name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={update} required /></label>
            <label>Service type<select name="serviceType" value={form.serviceType} onChange={update}><option value="standard">Standard</option><option value="express">Express</option></select></label>
          </div>
          <div className="estimate">Estimated charge: <strong>₹{estimate}</strong></div>
          {error && <p className="inline-error" role="alert">{error}</p>}
          {trackingId && <p className="success-message" role="status">Parcel booked! Tracking ID: <strong>{trackingId}</strong></p>}
          <button className="button button-primary" disabled={loadingHubs || hubs.length === 0}>Book parcel</button>
        </form>
      </section>
    </main>
  );
}
