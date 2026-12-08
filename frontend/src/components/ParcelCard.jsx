const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <p className="eyebrow">TRACKING ID</p>
          <strong>{trackingId}</strong>
        </div>
        <span className={`status-pill status-${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      <div className="parcel-details">
        <p><span>Destination</span><strong>{destinationCity}</strong></p>
        <p><span>Weight</span><strong>{weightKg} kg</strong></p>
        <p><span>Service</span><strong>{serviceType}{serviceType === 'express' && <em className="express-tag">EXPRESS</em>}</strong></p>
        <p><span>Charge</span><strong>₹{charge}</strong></p>
      </div>
      {status === 'booked' && (
        <button className="button button-outline cancel-button" type="button" onClick={() => onCancel(trackingId)}>
          Cancel parcel
        </button>
      )}
    </article>
  );
}
