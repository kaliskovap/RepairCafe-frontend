import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, AlertCircle } from 'lucide-react';

export default function RepairsCalendarPage() {
  return (
    <main className="page-area calendar-page">
      <Link className="detail-back" to="/my-repairs">
        <ArrowLeft size={17} /> Zpět na moje opravy
      </Link>
      <div className="calendar-heading">
        <span className="eyebrow">DOBROVOLNICKÁ ZÓNA</span>
        <h1>Kalendář oprav</h1>
        <p>Přehled naplánovaných oprav</p>
      </div>
      <section className="repairs-calendar calendar-unavailable" role="status" aria-live="polite">
        <div className="calendar-unavailable-icon"><CalendarDays size={28} /></div>
        <div>
          <h2>Kalendář zatím nemá žádné dostupné termíny</h2>
          <p>
            Backend aktuálně neposkytuje datum ani čas domluvené opravy. Jakmile bude
            doplněno plánování termínů, zobrazí se zde vaše naplánované opravy.
          </p>
          <Link className="button button-secondary" to="/my-repairs">
            Zpět na moje opravy
          </Link>
        </div>
      </section>
    </main>
  );
}
