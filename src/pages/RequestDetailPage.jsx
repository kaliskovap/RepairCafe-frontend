import { useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  LockKeyhole,
  Tag,
  UserRound,
  Wrench,
} from 'lucide-react';
import { sampleRequests } from '../data/requests.js';
import radioPhoto from '../assets/radio.jpg';
import bikePhoto from '../assets/bike.jpg';
import chairPhoto from '../assets/chair.jpg';
import lampPhoto from '../assets/lamp.jpg';
import headphonesPhoto from '../assets/headphones.jpg';
import drawerPhoto from '../assets/drawer.jpg';

const requestPhotos = {
  '1': radioPhoto,
  '2': bikePhoto,
  '3': lampPhoto,
  '4': chairPhoto,
  '5': headphonesPhoto,
  '6': drawerPhoto,
};

function formatDate(value) {
  if (!value || value === '-') return '—';
  const raw = String(value);
  const parsed = /^\d{4}-\d{2}-\d{2}/.test(raw)
    ? new Date(`${raw.slice(0, 10)}T12:00:00`)
    : new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toLocaleDateString('cs-CZ');
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="info-row">
      <span>{icon}</span>
      <small>{label}</small>
      <b>{value || '—'}</b>
    </div>
  );
}

export default function RequestDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const returnTo = location.state?.from || '/requests';
  const returnLabel = location.state?.fromLabel || 'Dostupné opravy';
  const request = useMemo(
    () => sampleRequests.find((item) => String(item.id) === String(id)),
    [id],
  );

  if (!request) {
    return (
      <main className="page-area request-detail-page">
        <section className="empty-panel">
          <h1>Požadavek nebyl nalezen</h1>
          <p>Požadavek není v aktuálně dostupných datech.</p>
          <Link className="button button-primary" to={returnTo}>
            Zpět na dostupné opravy
          </Link>
        </section>
      </main>
    );
  }

  const status = String(request.requestStatus || '');
  const statusLabels = {
    open: 'Otevřeno',
    planned: 'Naplánováno',
    completed: 'Dokončeno',
  };
  const statusClasses = { open: 'open', planned: 'planned', completed: 'done' };
  const statusLabel = statusLabels[status] || status || 'Stav není uveden';
  const statusClass = statusClasses[status] || '';
  const image = request.picture || requestPhotos[String(request.id)];
  const creatorName = request.creator?.name || '—';

  return (
    <main className="page-area request-detail-page">
      <div className="request-detail-content">
        <Link className="backlink" to={returnTo}>
          <ArrowLeft size={17} /> Zpět na {returnLabel}
        </Link>

        <div className="detail-grid" aria-label="Detail požadavku">
          <section className="detail-main">
            <h2>{request.name || 'Požadavek na opravu'}</h2>
            <div className="detail-tags">
              <span className="detail-category">{request.category || 'Ostatní'}</span>
              <span className={`status-pill${statusClass ? ` ${statusClass}` : ''}`}>{statusLabel}</span>
            </div>
            {image ? (
              <img
                className="detail-image"
                src={image}
                alt={request.name || 'Fotografie opravovaného předmětu'}
              />
            ) : (
              <div className="detail-image detail-image-empty">
                <Wrench size={34} />
                <span>Fotografie nebyla přiložena</span>
              </div>
            )}
            <section className="panel description" aria-labelledby="request-description-heading">
              <h3 id="request-description-heading">Popis problému</h3>
              <p>{request.description || 'K tomuto požadavku zatím nebyl přidán popis.'}</p>
            </section>
            {request.closeDate && request.closeDate !== '-' && (
              <section className="panel result-panel">
                <h3>Datum uzavření</h3>
                <p>{formatDate(request.closeDate)}</p>
              </section>
            )}
          </section>

          <aside className="panel detail-aside" aria-label="Informace o požadavku">
            <h3>Informace o požadavku</h3>
            <InfoRow icon={<Tag />} label="Kategorie" value={request.category} />
            <InfoRow icon={<UserRound />} label="Zadavatel" value={creatorName} />
            <InfoRow icon={<CalendarDays />} label="Vytvořeno" value={formatDate(request.creationDate)} />

            <div className="privacy-note">
              <LockKeyhole />
              <span>
                <b>Kontakt zatím není dostupný</b>
                <small>Backend zatím neposkytuje potvrzený údaj o schválení zájmu. Kontaktní údaje proto nezobrazujeme.</small>
              </span>
            </div>
          </aside>
        </div>
        <p className="prototype-note" role="note">
          Jde o prezentační detail z lokálních ukázkových dat. Backend zatím neposkytuje endpoint
          pro načtení konkrétního požadavku, proto zde nejsou dostupné živé údaje ani akce.
        </p>
      </div>
    </main>
  );
}
