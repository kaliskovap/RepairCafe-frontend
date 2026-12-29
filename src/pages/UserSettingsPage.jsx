import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Save, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  deleteUserAccount,
  deleteVolunteerProfile,
  fetchCategories,
  updateUserName,
  updateUserPassword,
  updateUserPicture,
  updateVolunteerProfile,
} from '../api/repairRequests.js';

export default function UserSettingsPage() {
  const { session, updateSession, signOut } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(session?.user?.name || '');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [picture, setPicture] = useState(null);
  const [categories, setCategories] = useState([]);
  const [volunteerCategory, setVolunteerCategory] = useState('');
  const [volunteerDescription, setVolunteerDescription] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (session?.user?.role !== 'volunteer') return undefined;
    const controller = new AbortController();
    fetchCategories({ token: session.token, signal: controller.signal })
      .then((items) => {
        setCategories(items);
        setVolunteerCategory(items[0]?.category || '');
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message || 'Kategorie se nepodařilo načíst.');
      });
    return () => controller.abort();
  }, [session?.token, session?.user?.role]);

  if (!session?.token) return <Navigate to="/login" replace />;

  async function run(key, action, successText) {
    setBusy(key);
    setError('');
    setNotice('');
    try {
      const result = await action();
      if (result?.newUserData) updateSession(result.newUserData);
      setNotice(result?.message || successText);
      return result;
    } catch (e) {
      setError(e.message || 'Operaci se nepodařilo dokončit.');
      return null;
    } finally {
      setBusy('');
    }
  }

  async function saveName(event) {
    event.preventDefault();
    if (!name.trim()) return setError('Jméno nesmí být prázdné.');
    await run('name', () => updateUserName({ token: session.token, newName: name }), 'Jméno bylo změněno.');
  }

  async function savePassword(event) {
    event.preventDefault();
    if (password !== passwordAgain) return setError('Zadaná hesla se neshodují.');
    if (password.length < 8) return setError('Nové heslo musí mít alespoň 8 znaků.');
    const result = await run('password',
      () => updateUserPassword({ token: session.token, newPassword: password, newPasswordRetype: passwordAgain }),
      'Heslo bylo změněno.',
    );
    if (result) { setPassword(''); setPasswordAgain(''); }
  }

  async function savePicture(event) {
    event.preventDefault();
    if (!picture) return setError('Nejprve vyberte fotografii.');
    await run('picture', () => updateUserPicture({ token: session.token, file: picture }), 'Profilová fotografie byla změněna.');
  }

  async function saveVolunteerProfile(event) {
    event.preventDefault();
    await run('volunteer',
      () => updateVolunteerProfile({ token: session.token, category: volunteerCategory, description: volunteerDescription.trim() }),
      'Dobrovolnický profil byl upraven.',
    );
  }

  async function removeVolunteerProfile() {
    if (!window.confirm('Opravdu chcete zrušit svůj dobrovolnický profil? Vaše převzaté opravy budou uvolněny.')) return;
    const result = await run('delete-volunteer', () => deleteVolunteerProfile({ token: session.token }), 'Dobrovolnický profil byl zrušen.');
    if (result) {
      // The backend changes the user's role to user. Refreshing the session requires a new login.
      signOut();
      navigate('/login', { replace: true, state: { from: '/' } });
    }
  }

  async function removeAccount() {
    if (!window.confirm('Opravdu chcete smazat svůj účet? Tuto akci nelze vrátit.')) return;
    const result = await run('delete-account', () => deleteUserAccount({ token: session.token }), 'Účet byl smazán.');
    if (result) {
      signOut();
      navigate('/', { replace: true });
    }
  }

  return (
    <main className="page-area admin-layout">
      <section className="admin-content">
        <div className="page-title">
          <div><span className="eyebrow">MŮJ ÚČET</span><h1>Nastavení účtu</h1><p>Správa osobních údajů a přístupových údajů.</p></div>
        </div>

        {error && <div className="admin-users-feedback admin-users-error" role="alert"><AlertCircle size={17} /> {error}</div>}
        {notice && <div className="admin-users-feedback admin-users-success" role="status"><CheckCircle2 size={17} /> {notice}</div>}

        <section className="admin-categories-current">
          <h2>Zobrazované jméno</h2>
          <form className="admin-category-form" onSubmit={saveName}>
            <label className="field">Jméno<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} /></label>
            <button className="button button-primary" disabled={Boolean(busy)}><Save size={16} /> {busy === 'name' ? 'Ukládám…' : 'Uložit jméno'}</button>
          </form>
        </section>

        <section className="admin-categories-current">
          <h2>Profilová fotografie</h2>
          <form className="admin-category-form" onSubmit={savePicture}>
            <label className="field">Vybrat fotografii<input type="file" accept="image/jpeg,image/png,image/gif" onChange={(e) => setPicture(e.target.files?.[0] || null)} /></label>
            <button className="button button-primary" disabled={Boolean(busy) || !picture}><Upload size={16} /> {busy === 'picture' ? 'Nahrávám…' : 'Nahrát fotografii'}</button>
          </form>
          <p>Podporované formáty: JPG, PNG a GIF. Maximální velikost 5 MB.</p>
        </section>

        <section className="admin-categories-current">
          <h2>Změna hesla</h2>
          <form className="admin-category-form" onSubmit={savePassword}>
            <label className="field">Nové heslo<input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>
            <label className="field">Nové heslo znovu<input type="password" autoComplete="new-password" value={passwordAgain} onChange={(e) => setPasswordAgain(e.target.value)} required minLength={8} /></label>
            <button className="button button-primary" disabled={Boolean(busy) || !password || !passwordAgain}><Save size={16} /> {busy === 'password' ? 'Ukládám…' : 'Změnit heslo'}</button>
          </form>
        </section>

        {session.user?.role === 'volunteer' && (
          <section className="admin-categories-current">
            <h2>Dobrovolnický profil</h2>
            <p>Zadejte požadovanou oblast a popis svých zkušeností. Backend zatím neposkytuje endpoint pro načtení aktuálních hodnot profilu.</p>
            <form className="admin-category-form" onSubmit={saveVolunteerProfile}>
              <label className="field">Oblast<select value={volunteerCategory} onChange={(e) => setVolunteerCategory(e.target.value)} required>{categories.map((item) => <option key={item.id} value={item.category}>{item.category}</option>)}</select></label>
              <label className="field">Zkušenosti a dovednosti<textarea rows={4} value={volunteerDescription} onChange={(e) => setVolunteerDescription(e.target.value)} required maxLength={1500} /></label>
              <button className="button button-primary" disabled={Boolean(busy) || !volunteerCategory || !volunteerDescription.trim()}><Save size={16} /> {busy === 'volunteer' ? 'Ukládám…' : 'Uložit profil'}</button>
            </form>
            <button className="button button-secondary" type="button" disabled={Boolean(busy)} onClick={removeVolunteerProfile}><Trash2 size={16} /> Zrušit dobrovolnický profil</button>
          </section>
        )}

        <section className="admin-categories-current">
          <h2>Smazání účtu</h2>
          <p>Smazáním účtu ztratíte přístup k Repair Café.</p>
          <button className="button button-secondary" type="button" disabled={Boolean(busy)} onClick={removeAccount}><Trash2 size={16} /> Smazat účet</button>
        </section>
      </section>
    </main>
  );
}
