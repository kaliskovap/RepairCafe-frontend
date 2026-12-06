import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Grid2X2 } from 'lucide-react';

const FILTERS = [
  { id: 'all', label: 'Všechny opravy', Icon: Grid2X2 },
  { id: 'planned', label: 'Naplánované', Icon: CalendarDays },
  { id: 'completed', label: 'Dokončené', Icon: CheckCircle2 },
];

export default function VolunteerSidebar({ activeFilter = 'all', activePage = 'repairs' }) {
  return (
    <aside className="filters volunteer-sidebar volunteer-sidebar-unified" aria-label="Navigace dobrovolníka">
      <h2>Moje opravy</h2>
      <nav aria-label="Přehled oprav">
        {FILTERS.map(({ id, label, Icon }) => (
          <Link
            key={id}
            to={id === 'all' ? '/my-repairs' : `/my-repairs?filter=${id}`}
            className={activePage === 'repairs' && activeFilter === id ? 'volunteer-side-current' : ''}
            aria-current={activePage === 'repairs' && activeFilter === id ? 'page' : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
        <div className="volunteer-sidebar-divider" />
        <Link
          to="/my-repairs/calendar"
          className={activePage === 'calendar' ? 'volunteer-side-current' : ''}
          aria-current={activePage === 'calendar' ? 'page' : undefined}
        >
          <CalendarDays size={18} aria-hidden="true" />
          <span>Kalendář</span>
        </Link>
      </nav>
    </aside>
  );
}
