import { Link, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import logo from '../assets/repair-cafe-logo.png';

export default function AppHeader() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const handleSignOut = () => {
    signOut();
    navigate('/', { replace: true });
  };

  return (
    <header className="topnav">
      <Link className="logo-home" to="/" aria-label="Repair Café – úvod">
        <img className="logo" src={logo} alt="Repair Café" />
      </Link>
      <div className="top-actions">
        {session ? (
          <span className="user-menu">
            <span className="user-avatar"><UserRound size={16} /></span>
            <span className="shell-user-name">{session.user?.name || session.user?.email || 'Přihlášený uživatel'}</span>
          </span>
        ) : (
          <Link className="shell-login" to="/login"><LogIn size={16} /> Přihlásit se</Link>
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
