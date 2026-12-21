import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Wrench, CalendarDays, Tag, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { fetchPublicRepairRequests, updateRepairRequest, resolveRepairRequestPictureUrl } from '../api/repairRequests.js';

function formatDate(value) {
  if (!value || value === '-') return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function RequestsPage() {
  const { session } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const canClaim = session?.user?.role === 'volunteer';

  const load = useCallback(async (signal) => {
    if (!session?.token) { setLoading(false); setError('Pro zobrazení dostupných oprav se přihlaste.'); return; }
    setLoading(true); setError('');
    try { setRequests(await fetchPublicRepairRequests({ token: session.token, signal })); }
    catch (e) { if (e.name !== 'AbortError') setError(e.message || 'Dostupné opravy se nepodařilo načíst.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [session?.token]);

  useEffect(() => { const c = new AbortController(); load(c.signal); return () => c.abort(); }, [load]);

  async function claim(item) {
    setBusyId(item.id); setActionError('');
    try {
      await updateRepairRequest({ token: session.token, idRequest: item.id, requestStatus: 'planned', repairStatusDescription: '-' });
      setRequests((current) => current.filter((r) => String(r.id) !== String(item.id)));
    } catch (e) { setActionError(e.message || 'Požadavek se nepodařilo převzít.'); }
    finally { setBusyId(null); }
  }

  const cards = useMemo(() => requests, [requests]);
  return <main className="page-area available-page"><div className="available-layout"><section className="available-results" aria-labelledby="available-heading">
    <div className="available-results-head"><div><h1 id="available-heading">Dostupné opravy</h1><p>Vyberte opravu, se kterou můžete pomoci.</p></div></div>
    {!session?.token && <div className="available-empty"><p>Pro načtení požadavků se přihlaste.</p><Link className="btn-primary" to="/login" state={{ from: '/requests' }}>Přihlásit se</Link></div>}
    {loading && <div className="available-empty" role="status">Načítám dostupné opravy…</div>}
    {error && <div className="available-empty" role="alert"><AlertCircle/><h2>Požadavky se nepodařilo načíst</h2><p>{error}</p><button className="button button-secondary" onClick={() => load() }><RefreshCw size={16}/> Zkusit znovu</button></div>}
    {actionError && <p className="admin-users-feedback admin-users-error" role="alert">{actionError}</p>}
    {!loading && !error && session?.token && cards.length === 0 && <div className="available-empty"><Wrench/><h2>Momentálně nejsou dostupné žádné opravy</h2><p>Veřejné požadavky se zde zobrazí po jejich vytvoření.</p></div>}
    {!loading && !error && cards.length > 0 && <div className="available-grid">{cards.map((item) => <article className="available-card" key={item.id}>
      <div className="available-card-photo">{item.picture ? <img src={resolveRepairRequestPictureUrl(item.picture)} alt={item.name || 'Předmět k opravě'} loading="lazy"/> : <span className="available-photo-placeholder"><Wrench size={30}/></span>}</div>
      <div className="available-card-content"><div className="available-card-tags"><span className="available-category"><Tag size={12}/>{item.category}</span><span className="available-open-badge">Otevřeno</span></div><h2>{item.name}</h2><p>{item.description}</p><div className="available-card-meta"><span><CalendarDays size={13}/> {formatDate(item.creationDate)}</span><span><UserRound size={13}/> {item.userName || 'Zadavatel'}</span></div>
      <Link className="button button-secondary available-card-button" to={`/requests/${item.id}`} state={{ from: '/requests', fromLabel: 'Dostupné opravy' }}>Detail požadavku</Link>{canClaim ? <button className="button button-primary available-card-button" disabled={busyId === item.id} onClick={() => claim(item)}>{busyId === item.id ? 'Přebírám…' : 'Převzít opravu'}</button> : <small>Pro převzetí opravy je potřeba role dobrovolníka.</small>}
      </div></article>)}</div>}
  </section></div></main>;
}
