import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Coffee, AlertCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

export default function RepairsCalendarPage() {
  const { session } = useAuth();

  return (
    <div className="browse-page">
      <header className="browse-header">
        <Link className="brand" to="/">
          <span className="brand-mark"><Coffee /></span>
          <b>Repair Café</b>
        </Link>
        <nav>
          <Link to="/requests">Dostupné opravy</Link>
          <Link to="/my-repairs">Moje opravy</Link>
          <span className="signed-in-label">{session?.user?.name || session?.user?.email || 'Dobrovolník'}</span>
        </nav>
      </header>
      <main className="calendar-page">
        <Link className="detail-back" to="/my-repairs">
          <ArrowLeft size={17} /> Zpět na moje opravy
        </Link>
        <div className="calendar-heading">
          <span className="eyebrow">DOBROVOLNICKÁ ZÓNA</span>
          <h1>Kalendář oprav</h1>
          <p>Přehled naplánovaných oprav</p>
        </div>
        <section className="calendar-state calendar-error" role="status">
          <AlertCircle />
          <div>
            <strong>Kalendář zatím není možné naplnit</strong>
            <p>Aktuální backend neobsahuje datum ani čas domluvené opravy. Kalendář bude možné zapojit po doplnění API pro plánování termínů.</p>
          </div>
        </section>
      </main>
      <footer className="request-footer">Repair Café · Komunitní opravy</footer>
    </div>
  );
}
