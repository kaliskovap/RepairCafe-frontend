import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Wrench,
  CalendarDays,
  Users,
  LogIn,
  UserRound,
  ClipboardList,
  LayoutDashboard,
  ListChecks,
  Tag,
  Info,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import logo from '../assets/repair-cafe-logo.png';

export default function AppHeader() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const role = String(session?.user?.role || '').toLowerCase();
  const closeMenu = () => setMenuOpen(false);
  const handleSignOut = () => {
    signOut();
    closeMenu();
    navigate('/', { replace: true });
  };

  // Navigation follows the role-specific structure used in the original demo.
  const navigation = role === 'admin'
    ? [
        { to: '/admin', label: 'Přehled', icon: LayoutDashboard, end: true },
        { to: '/admin/requests', label: 'Správa požadavků', icon: ListChecks },
        { to: '/my-repairs/calendar', label: 'Kalendář oprav', icon: CalendarDays },
        { to: '/admin/users', label: 'Uživatelé a role', icon: Users },
        { to: '/admin/categories', label: 'Správa kategorií', icon: Tag },
      ]
    : role === 'volunteer'
      ? [
          { to: '/requests', label: 'Dostupné opravy', icon: Wrench, end: true },
          { to: '/my-repairs', label: 'Moje opravy', icon: Wrench },
          { to: '/my-repairs/calendar', label: 'Kalendář oprav', icon: CalendarDays },
        ]
      : role === 'user'
        ? [
            { to: '/my-requests', label: 'Moje požadavky', icon: ClipboardList },
          ]
        : [];

  return (
    <header className="topnav">
      <Link className="logo-home" to="/" aria-label="Repair Café – úvod" onClick={closeMenu}>
        <img className="logo" src={logo} alt="Repair Café" />
      </Link>
      <button
        className="hamb"
        type="button"
        aria-label={menuOpen ? 'Zavřít navigaci' : 'Otevřít navigaci'}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav id="main-navigation" className={`mainnav${menuOpen ? ' nav-open' : ''}`} aria-label="Hlavní navigace">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={closeMenu}>
            <Icon /> <span>{label}</span>
          </NavLink>
        ))}
        <Link to="/#o-nas" onClick={closeMenu}><Info /> <span>O nás</span></Link>
      </nav>
      <div className="top-actions">
        {session ? (
          <Link className="user-menu user-menu-link" to={role === 'admin' ? '/admin' : role === 'volunteer' ? '/my-repairs' : '/my-requests'} onClick={closeMenu}>
            <span className="user-avatar"><UserRound size={16} /></span>
            <span className="shell-user-name">{session.user?.name || session.user?.email || 'Přihlášený uživatel'}</span>
          </Link>
        ) : (
          <Link className="shell-login" to="/login" onClick={closeMenu}><LogIn size={16} /> Přihlásit se</Link>
        )}
        {session && (
          <button className="button button-secondary header-logout" type="button" onClick={handleSignOut}>
            <LogOut size={15} /> <span>Odhlásit se</span>
          </button>
        )}
      </div>
    </header>
  );
}
