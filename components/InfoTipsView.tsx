import { ACCOMMODATIONS, TRIP_TIPS } from '@/lib/trip-data';
import { MapPinIcon } from './Icons';

export function InfoTipsView() {
  return (
    <section aria-labelledby="info-heading">
      <h2 id="info-heading" className="section-heading">
        Penginapan & Tips Penting
      </h2>
      <p className="section-intro">
        Daftar tiga lokasi menginap selama 20-25 Desember 2026 beserta catatan penting
        untuk perjalanan keluarga.
      </p>

      <div className="stay-grid">
        {ACCOMMODATIONS.map((stay) => (
          <article key={stay.name} className="stay-card">
            <p className="stay-dates">{stay.dates}</p>
            <h3 className="stay-name">{stay.name}</h3>
            <p className="stay-detail">
              <strong>Lokasi:</strong> {stay.location}
            </p>
            <p className="stay-detail">
              <strong>Jam:</strong> {stay.checkInOut}
            </p>
            <p className="stay-detail">{stay.notes}</p>
            <a
              className="maps-link"
              href={stay.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPinIcon />
              <span>Buka Maps</span>
            </a>
          </article>
        ))}
      </div>

      <div className="motif-divider" aria-hidden="true">
        <span className="motif-diamond" />
      </div>

      <h3 className="section-heading" style={{ fontSize: '1.25rem' }}>
        11 Tips Penting
      </h3>
      <ol className="tips-list" style={{ marginTop: '12px' }}>
        {TRIP_TIPS.map((tip) => (
          <li
            key={tip.number}
            className={`tip-item${tip.priority ? ' tip-item--priority' : ''}`}
          >
            <span className="tip-num" aria-hidden="true">
              {tip.number}
            </span>
            <p className="tip-text">
              {tip.priority && (
                <span className="tip-priority-label">Prioritas pemesanan</span>
              )}
              {tip.text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
