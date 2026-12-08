import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import logo from '../assets/repair-cafe-logo.png';
import { useAuth } from '../auth/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function postAuth(path, payload) {
  const response = await fetch(`${API_URL}/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.token || !data.user) {
    const messages = {
      'User not found': 'Účet s tímto e-mailem nebyl nalezen.',
      'Invalid credentials': 'E-mail nebo heslo není správné.',
      'User already exists': 'Účet s tímto e-mailem již existuje.',
      'Passwords do not match': 'Zadaná hesla se neshodují.',
    };
    throw new Error(messages[data.message] || data.message || 'Požadavek se nepodařilo dokončit.');
  }
  return data;
}

export default function LoginPage() {
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('login');
  const { signIn, session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function finishSignIn(data, normalizeNewUser = false) {
    // The current backend's register response omits role although the inserted
    // database row is created with role="user". Normalize the client session;
    // no backend code or JWT claims are changed here.
    const user = normalizeNewUser
      ? { ...data.user, role: data.user?.role || 'user' }
      : data.user;
    signIn({ ...data, user });
    navigate(location.state?.from || '/', { replace: true });
  }

  async function handleGoogleSuccess(response) {
    if (!response.credential) {
      setError('Google neposkytl přihlašovací token. Zkuste to znovu.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await postAuth('google', { credential: response.credential });
      finishSignIn(data);
    } catch (err) {
      setError(err.message || 'Nepodařilo se spojit se serverem.');
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await postAuth('email', {
        email: String(formData.get('email') || '').trim(),
        password: String(formData.get('password') || ''),
      });
      finishSignIn(data);
    } catch (err) {
      setError(err.message || 'Nepodařilo se spojit se serverem.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get('password') || '');
    const passwordRetype = String(formData.get('passwordRetype') || '');
    if (password !== passwordRetype) {
      setError('Zadaná hesla se neshodují.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await postAuth('register', {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        password,
        passwordRetype,
      });
      finishSignIn(data, true);
    } catch (err) {
      setError(err.message || 'Registraci se nepodařilo dokončit.');
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
  }

  return (
    <main className="login-page">
      <div className="login-topbar">
        <Link className="login-brand" to="/" aria-label="Repair Café – úvod">
          <img src={logo} alt="Repair Café" />
        </Link>
        <Link className="back-link" to="/">
          <ArrowLeft size={17} /> Zpět na úvodní stránku
        </Link>
      </div>
      <section className="login-card" aria-labelledby="login-title">
        <span className="eyebrow">PŘIHLÁŠENÍ DO REPAIR CAFÉ</span>
        <h1 id="login-title">{session ? 'Jste přihlášeni' : mode === 'register' ? 'Vytvoření účtu' : 'Přihlášení'}</h1>
        {session ? (
          <>
            <p>Jste přihlášeni jako <strong>{session.user?.name || session.user?.email}</strong>.</p>
            <button className="button button-role" type="button" onClick={() => navigate('/')}>Pokračovat do aplikace</button>
          </>
        ) : (
          <>
            <p>
              {mode === 'register'
                ? 'Vytvořte si účet pomocí e-mailu a hesla.'
                : 'Přihlaste se pomocí Google účtu nebo e-mailu a hesla.'}
            </p>
            {mode === 'login' && (
              <>
                <div className="login-provider-panel">
                  <div className="login-provider-heading">Pokračovat pomocí Google</div>
                  <div className="google-login-wrap">
                    {busy ? (
                      <span className="muted" role="status">Přihlašování…</span>
                    ) : (
                      <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError('Google přihlášení se nezdařilo.')}
                        text="continue_with"
                        shape="rectangular"
                        width="100%"
                        useOneTap={false}
                      />
                    )}
                  </div>
                </div>
                <div className="login-divider"><span>nebo e-mailem</span></div>
                <form className="auth-form" onSubmit={handleEmailLogin}>
                  <label className="field">
                    <span>E-mail</span>
                    <input type="email" name="email" autoComplete="email" placeholder="vas@email.cz" required disabled={busy} />
                  </label>
                  <label className="field">
                    <span>Heslo</span>
                    <input type="password" name="password" autoComplete="current-password" placeholder="Zadejte heslo" required disabled={busy} />
                  </label>
                  <button className="button button-primary auth-submit" type="submit" disabled={busy}>
                    {busy ? 'Přihlašování…' : 'Přihlásit se'}
                  </button>
                </form>
                <p className="auth-switch">Ještě nemáte účet? <button type="button" onClick={() => switchMode('register')}>Zaregistrujte se</button></p>
              </>
            )}
            {mode === 'register' && (
              <form className="auth-form" onSubmit={handleRegister}>
                <label className="field">
                  <span>Jméno</span>
                  <input type="text" name="name" autoComplete="name" placeholder="Vaše jméno" required minLength={2} disabled={busy} />
                </label>
                <label className="field">
                  <span>E-mail</span>
                  <input type="email" name="email" autoComplete="email" placeholder="vas@email.cz" required disabled={busy} />
                </label>
                <label className="field">
                  <span>Heslo</span>
                  <input type="password" name="password" autoComplete="new-password" placeholder="Zvolte heslo" required minLength={8} disabled={busy} />
                </label>
                <label className="field">
                  <span>Potvrzení hesla</span>
                  <input type="password" name="passwordRetype" autoComplete="new-password" placeholder="Zadejte heslo znovu" required minLength={8} disabled={busy} />
                </label>
                <button className="button button-primary auth-submit" type="submit" disabled={busy}>
                  {busy ? 'Vytváření účtu…' : 'Vytvořit účet'}
                </button>
                <p className="auth-switch">Už účet máte? <button type="button" onClick={() => switchMode('login')}>Přihlaste se</button></p>
              </form>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <div className="login-security">
              <ShieldCheck size={18} />
              <span>Heslo Google účtu aplikaci Repair Café nesdělujete. Ověření Google přihlášení probíhá přes Google.</span>
            </div>
            <p className="login-note">Přihlášení přes Microsoft a Apple zatím není v aplikaci dostupné.</p>
          </>
        )}
      </section>
    </main>
  );
}
