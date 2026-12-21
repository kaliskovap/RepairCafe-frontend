import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, CalendarDays, RefreshCw } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { fetchCalendarData } from '../api/repairRequests.js';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function RepairsCalendarPage() {
  const { session } = useAuth();
  const isAdmin = session?.user?.role === 'admin';
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async (signal) => {
    setLoading(true); setError('');
    try { setEvents(await fetchCalendarData({ token: session.token, signal })); }
    catch (e) { if (e.name !== 'AbortError') setError(e.message || 'Kalendář se nepodařilo načíst.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [session?.token]);
  useEffect(() => { const controller = new AbortController(); load(controller.signal); return () => controller.abort(); }, [load]);
  if (!session?.token) return <Navigate to="/login" replace />;
  if (!['volunteer', 'admin'].includes(session.user?.role)) return <Navigate to="/" replace />;
  return <main className="page-area calendar-page"><section>
    <div className="page-title"><div><span className="eyebrow">{isAdmin ? 'SPRÁVA PLATFORMY' : 'DOBROVOLNICKÁ ZÓNA'}</span><h1>Kalendář oprav</h1><p>Přehled naplánovaných oprav</p></div><button className="button button-secondary" onClick={() => load()} disabled={loading}><RefreshCw size={15}/> Obnovit</button></div>
    {loading && <section className="calendar-unavailable" role="status">Načítám kalendář…</section>}
    {error && <section className="calendar-unavailable" role="alert"><AlertCircle size={24}/><div><h2>Kalendář se nepodařilo načíst</h2><p>{error}</p><button className="button button-secondary" onClick={() => load()}><RefreshCw size={15}/> Zkusit znovu</button></div></section>}
    {!loading && !error && events.length === 0 && <section className="calendar-unavailable" role="status"><CalendarDays size={28}/><div><h2>Zatím zde nejsou naplánované opravy</h2><p>Jakmile bude oprava naplánována, zobrazí se zde.</p><Link className="button button-secondary" to={isAdmin ? '/admin' : '/my-repairs'}>{isAdmin ? 'Zpět na administraci' : 'Zpět na moje opravy'}</Link></div></section>}
    {!loading && !error && events.length > 0 && <div className="my-repairs-list">{events.map((event) => <article className="my-repair-card" key={`${event.idRequest}-${event.startDate}`}><div className="my-repair-main"><h2>{event.name || `Oprava #${event.idRequest}`}</h2><div className="my-repair-meta"><span>{event.category || 'Ostatní'}</span><span>{formatDate(event.startDate)} – {formatDate(event.finishDate)}</span></div></div><Link className="button button-secondary" to={`/requests/${event.idRequest}`} state={{ from: '/my-repairs/calendar', fromLabel: 'Kalendář oprav' }}>Detail</Link></article>)}</div>}
  </section></main>;
}
