import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import VolunteerSidebar from '../components/VolunteerSidebar.jsx';

export default function RepairsCalendarPage() {
  const { session } = useAuth();
  const isAdmin = session?.user?.role === 'admin';
  return (
    <main className={`page-area calendar-page${isAdmin ? ' admin-layout admin-calendar-layout' : ' volunteer-layout'}`}>
      {isAdmin ? <AdminSidebar /> : <VolunteerSidebar activePage="calendar" />}
      <section className={isAdmin ? 'admin-content' : undefined}>
      {!isAdmin && <div className="calendar-heading">
        <span className="eyebrow">DOBROVOLNICKÁ ZÓNA</span>
        <h1>Kalendář oprav</h1>
        <p>Přehled naplánovaných oprav</p>
      </div>}
      {isAdmin && <div className="page-title"><div><span className="eyebrow">SPRÁVA PLATFORMY</span><h1>Kalendář oprav</h1><p>Přehled naplánovaných oprav</p></div></div>}
      <section className="repairs-calendar calendar-unavailable" role="status" aria-live="polite">
        <div className="calendar-unavailable-icon"><CalendarDays size={28} /></div>
        <div>
          <h2>Kalendář zatím nemá žádné dostupné termíny</h2>
          <p>
            Backend aktuálně neposkytuje datum ani čas domluvené opravy. Jakmile bude
            doplněno plánování termínů, zobrazí se zde vaše naplánované opravy.
          </p>
          <Link className="button button-secondary" to={isAdmin ? '/admin' : '/my-repairs'}>
            {isAdmin ? 'Zpět na administraci' : 'Zpět na moje opravy'}
          </Link>
        </div>
      </section>
      </section>
    </main>
  );
}
