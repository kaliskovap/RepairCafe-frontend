import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, Wrench, CalendarDays, Users, LogIn, UserRound, ClipboardList, LayoutDashboard, ListChecks } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import logo from '../assets/repair-cafe-logo.png';

export default function AppHeader() {
  const { session } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const role = String(session?.user?.role || '').toLowerCase();
  const isAdmin = role === 'admin';
  const isVolunteer = role === 'volunteer';
  const isCustomer = role === 'user';
  const closeMenu = () => setMenuOpen(false);

  return <header className="topnav">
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
      <NavLink to="/requests" onClick={closeMenu}> <Wrench/> Dostupné opravy</NavLink>
      {session && <NavLink to="/requests/new" onClick={closeMenu}><ClipboardList/> Vytvořit požadavek</NavLink>}
      {session && isCustomer && <NavLink to="/my-requests" onClick={closeMenu}><ClipboardList/> Moje požadavky</NavLink>}
      {session && isVolunteer && <NavLink to="/my-repairs" onClick={closeMenu}><CalendarDays/> Moje opravy</NavLink>}
      {session && isAdmin && <NavLink to="/admin" onClick={closeMenu}><LayoutDashboard/> Přehled</NavLink>}
      {session && isAdmin && <NavLink to="/admin/requests" onClick={closeMenu}><ListChecks/> Požadavky</NavLink>}
      {session && isAdmin && <NavLink to="/admin/users" onClick={closeMenu}><Users/> Uživatelé</NavLink>}
    </nav>
    <div className="top-actions">
      {session ? <div className="user-menu"><span className="user-avatar"><UserRound size={16}/></span><span className="shell-user-name">{session.user?.name || session.user?.email || 'Přihlášený uživatel'}</span></div> : <Link className="shell-login" to="/login"><LogIn size={16}/> Přihlásit se</Link>}
    </div>
  </header>;
}
