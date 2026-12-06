import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Search, Users, RefreshCw, ShieldCheck, Save } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const ROLE_LABELS = { admin: 'Administrátor', volunteer: 'Dobrovolník', user: 'Uživatel' };
const ROLE_OPTIONS = ['user', 'volunteer', 'admin'];

function getErrorMessage(status, serverMessage) {
  if (status === 401) return 'Přihlášení vypršelo nebo není platné. Přihlaste se prosím znovu.';
  if (status === 403 || (status === 500 && /not admin/i.test(serverMessage || ''))) {
    return 'K této části nemáte oprávnění. Je dostupná pouze administrátorům.';
  }
  if (status === 404) return 'Požadovaná operace nebyla na serveru nalezena.';
  return serverMessage || `Požadavek se nepodařilo dokončit (HTTP ${status}).`;
}

async function readResponse(response) {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getErrorMessage(response.status, data?.message || data?.error));
  }
  return data;
}

export default function AdminUsersPage() {
  const { session } = useAuth();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [pendingRoles, setPendingRoles] = useState({});
  const [savingUserId, setSavingUserId] = useState(null);

  const loadUsers = useCallback(async (signal) => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await fetch(`${API_URL}/userSettings/getUsers`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.token}` },
        signal,
      });
      const data = await readResponse(response);
      if (!Array.isArray(data)) throw new Error('Server vrátil neočekávaný formát seznamu uživatelů.');
      setUsers(data);
      setPendingRoles({});
    } catch (error) {
      if (error.name !== 'AbortError') setLoadError(error.message || 'Uživatele se nepodařilo načíst.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [session?.token]);

  useEffect(() => {
    if (!session?.token || session?.user?.role !== 'admin') return undefined;
    const controller = new AbortController();
    loadUsers(controller.signal);
    return () => controller.abort();
  }, [loadUsers, session?.token, session?.user?.role]);

  const filteredUsers = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('cs');
    if (!normalized) return users;
    return users.filter((user) =>
      `${user.name || ''} ${user.email || ''} ${user.role || ''} ${user.id || ''}`
        .toLocaleLowerCase('cs')
        .includes(normalized),
    );
  }, [users, query]);

  const changePendingRole = (userId, role) => {
    setPendingRoles((current) => ({ ...current, [userId]: role }));
    setSaveError('');
    setSuccessMessage('');
  };

  const saveRole = async (user) => {
    const role = pendingRoles[user.id];
    if (!role || role === user.role) return;
    setSavingUserId(user.id);
    setSaveError('');
    setSuccessMessage('');
    try {
      const response = await fetch(`${API_URL}/userSettings/updateRole`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: Number(user.id), role }),
      });
      const result = await readResponse(response);
      setUsers((current) => current.map((item) =>
        item.id === user.id ? { ...item, role } : item,
      ));
      setPendingRoles((current) => {
        const next = { ...current };
        delete next[user.id];
        return next;
      });
      setSuccessMessage(result?.message || `Role uživatele ${user.name || user.email || user.id} byla změněna.`);
    } catch (error) {
      setSaveError(error.message || 'Změnu role se nepodařilo uložit.');
    } finally {
      setSavingUserId(null);
    }
  };

  if (!session?.token) return <Navigate to="/login" replace />;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <div className="admin-users-page">
      <header className="admin-users-header">
        <Link className="brand" to="/">
          <span className="brand-mark"><Users /></span>
          <b>Repair Café</b>
        </Link>
        <Link to="/" className="admin-back-link"><ArrowLeft size={17} /> Zpět na úvod</Link>
      </header>

      <main className="admin-users-content">
        <div className="admin-users-heading">
          <div>
            <span className="eyebrow">SPRÁVA PLATFORMY</span>
            <h1>Uživatelé</h1>
            <p>Přehled registrovaných uživatelů a správa jejich rolí.</p>
          </div>
          <div className="admin-users-total"><Users size={19} /><strong>{users.length}</strong><span>uživatelů</span></div>
        </div>

        <label className="admin-users-search">
          <Search size={19} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Hledat podle jména, e-mailu, role nebo ID…"
          />
        </label>

        {saveError && <div className="admin-users-feedback admin-users-error" role="alert">{saveError}</div>}
        {successMessage && <div className="admin-users-feedback admin-users-success" role="status">{successMessage}</div>}

        {loading ? (
          <div className="admin-users-state">Načítám uživatele…</div>
        ) : loadError ? (
          <div className="admin-users-error" role="alert">
            <p>{loadError}</p>
            <button className="button button-secondary" onClick={() => loadUsers()}>
              <RefreshCw size={16} /> Zkusit znovu
            </button>
          </div>
        ) : filteredUsers.length ? (
          <div className="admin-users-table-wrap">
            <table className="admin-users-table">
              <thead><tr><th>Uživatel</th><th>E-mail</th><th>Role</th><th>ID</th><th>Akce</th></tr></thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const selectedRole = pendingRoles[user.id] ?? user.role;
                  const changed = selectedRole !== user.role;
                  const isSelf = Number(user.id) === Number(session.user?.id);
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-user-identity">
                          {user.picture ? <img src={user.picture} alt="" /> : <span className="admin-user-avatar">{(user.name || '?').slice(0, 1).toLocaleUpperCase('cs')}</span>}
                          <strong>{user.name || 'Bez jména'}</strong>
                        </div>
                      </td>
                      <td>{user.email || '—'}</td>
                      <td>
                        <select
                          className="admin-user-role-select"
                          aria-label={`Role uživatele ${user.name || user.id}`}
                          value={selectedRole}
                          disabled={isSelf || savingUserId === user.id}
                          onChange={(event) => changePendingRole(user.id, event.target.value)}
                        >
                          {ROLE_OPTIONS.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
                        </select>
                      </td>
                      <td className="admin-user-id">{user.id}</td>
                      <td>
                        <button
                          className="button button-secondary admin-user-save"
                          disabled={!changed || savingUserId === user.id}
                          onClick={() => saveRole(user)}
                        >
                          <Save size={15} /> {savingUserId === user.id ? 'Ukládám…' : 'Uložit'}
                        </button>
                        {isSelf && <span className="admin-user-self-note">Vlastní roli nelze změnit</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="admin-users-result-count">Zobrazeno {filteredUsers.length} z {users.length} uživatelů</div>
          </div>
        ) : (
          <div className="admin-users-empty">
            <ShieldCheck size={28} />
            <h2>{users.length ? 'Žádní uživatelé neodpovídají hledání' : 'Zatím zde nejsou žádní uživatelé'}</h2>
            <p>{users.length ? 'Zkuste změnit hledaný výraz.' : 'Seznam se zobrazí po registraci uživatelů.'}</p>
          </div>
        )}
      </main>
    </div>
  );
}
