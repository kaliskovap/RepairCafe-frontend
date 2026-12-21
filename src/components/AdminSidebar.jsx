import { NavLink } from 'react-router-dom';
import { CalendarDays, ClipboardList, LayoutDashboard, Tag, Users, HandHeart } from 'lucide-react';

const ITEMS = [
  { to: '/admin', label: 'Přehled', Icon: LayoutDashboard, end: true },
  { to: '/admin/requests', label: 'Správa požadavků', Icon: ClipboardList },
  { to: '/my-repairs/calendar', label: 'Kalendář oprav', Icon: CalendarDays },
  { to: '/admin/users', label: 'Uživatelé a role', Icon: Users },
  { to: '/admin/volunteers', label: 'Žádosti dobrovolníků', Icon: HandHeart },
  { to: '/admin/categories', label: 'Správa kategorií', Icon: Tag },
];

export default function AdminSidebar() {
  return (
    <aside className="filters admin-sidebar admin-sidebar-unified" aria-label="Administrace">
      <h2>Administrace</h2>
      <nav aria-label="Navigace administrace">
        {ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `admin-sidebar-link${isActive ? ' admin-side-current' : ''}`}
            aria-label={label}
          >
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
