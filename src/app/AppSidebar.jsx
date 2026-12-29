import { NavLink, Link } from 'react-router-dom';
import { CalendarDays, ClipboardList, HandHeart, Info, LayoutDashboard, ListChecks, Tag, Users, Wrench, Settings, ScrollText } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

const MENUS = {
  admin: [
    { to: '/admin', label: 'Přehled', Icon: LayoutDashboard, end: true },
    { to: '/admin/requests', label: 'Správa požadavků', Icon: ListChecks },
    { to: '/requests', label: 'Dostupné opravy', Icon: Wrench },
    { to: '/my-repairs/calendar', label: 'Kalendář oprav', Icon: CalendarDays },
    { to: '/admin/users', label: 'Uživatelé a role', Icon: Users },
    { to: '/admin/volunteers', label: 'Žádosti dobrovolníků', Icon: HandHeart },
    { to: '/admin/categories', label: 'Správa kategorií', Icon: Tag },
    { to: '/admin/audit-log', label: 'Auditní log', Icon: ScrollText },
  ],
  volunteer: [
    { to: '/requests', label: 'Dostupné opravy', Icon: Wrench, end: true },
    { to: '/my-repairs', label: 'Moje opravy', Icon: ClipboardList, end: true },
    { to: '/my-repairs/calendar', label: 'Kalendář oprav', Icon: CalendarDays },
  ],
  user: [
    { to: '/my-requests', label: 'Moje požadavky', Icon: ClipboardList },
    { to: '/requests/new', label: 'Vytvořit požadavek', Icon: Wrench },
  ],
};

export default function AppSidebar() {
  const { session } = useAuth();
  if (!session) return null;
  const role = String(session.user?.role || 'user').toLowerCase();
  const items = MENUS[role] || MENUS.user;
  return (
    <aside className="app-sidebar" aria-label="Postranní navigace">
      <h2>{role === 'admin' ? 'Administrace' : role === 'volunteer' ? 'Dobrovolnická zóna' : 'Můj účet'}</h2>
      <nav>
        {items.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `app-sidebar-link${isActive ? ' active' : ''}`}>
            <Icon size={18} aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ))}
        <NavLink to="/settings" className={({ isActive }) => `app-sidebar-link${isActive ? ' active' : ''}`}>
          <Settings size={18} aria-hidden="true" /><span>Nastavení účtu</span>
        </NavLink>
        <Link className="app-sidebar-link app-sidebar-about" to="/#o-nas"><Info size={18} aria-hidden="true"/><span>O nás</span></Link>
      </nav>
    </aside>
  );
}
