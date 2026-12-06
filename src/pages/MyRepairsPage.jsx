import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  UserRound,
  Wrench,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import VolunteerSidebar from '../components/VolunteerSidebar.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
function formatDate(value) {
  if (!value || value === '-') return '—';
  const raw = String(value);
  const date = /^\d{4}-\d{2}-\d{2}/.test(raw)
    ? new Date(`${raw.slice(0, 10)}T12:00:00`)
    : new Date(raw);
  return Number.isNaN(date.getTime())
    ? raw
    : new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function statusInfo(value) {
  const status = String(value || '').toLowerCase();
  if (status === 'planned') return { label: 'Naplánováno', className: 'planned' };
  if (status === 'completed') return { label: 'Dokončeno', className: 'done' };
  if (status === 'open') return { label: 'Otevřeno', className: 'open' };
  if (status === 'cancelled' || status === 'canceled') return { label: 'Zrušeno', className: 'cancelled' };
  return { label: value || 'Stav není uveden', className: '' };
}

function requesterName(item) {
  return item.creator?.name || 'Zadavatel';
}

export default function MyRepairsPage() {
  const { session } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedFilter = searchParams.get('filter');
  const filter = ['all', 'planned', 'completed'].includes(requestedFilter) ? requestedFilter : 'all';
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadRepairs(signal) {
    if (!session?.token) {
      setError('Pro zobrazení vlastních oprav se musíte přihlásit.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/repairRequests/getRequests`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ typeOfRequests: 'assignedToMe' }),
        signal,
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
      if (response.status === 403) throw new Error('Přehled oprav je dostupný pouze uživateli s rolí dobrovolníka.');
      if (!response.ok) throw new Error(data.message || 'Opravy se nepodařilo načíst.');

      if (Array.isArray(data)) {
        setRepairs(data);
      } else if (data.message === 'You have no assigned repair requests') {
        setRepairs([]);
      } else {
        throw new Error('Server vrátil neočekávaný formát přehledu oprav.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Nepodařilo se spojit se serverem.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadRepairs(controller.signal);
    return () => controller.abort();
  }, [session?.token]);

  const visibleRepairs = useMemo(() => {
    if (filter === 'all') return repairs;
    return repairs.filter((item) => String(item.requestStatus || '').toLowerCase() === filter);
  }, [repairs, filter]);

  return (
    <main className="page-area my-repairs-page">
      <div className="my-repairs-layout">
        <VolunteerSidebar activeFilter={filter} activePage="repairs" />

        <section className="my-repairs-main">
          <div className="my-repairs-heading">
            <div>
              <h1>Moje opravy</h1>
              <p>Přehled oprav, o které se staráte jako dobrovolník.</p>
            </div>
          </div>

          {loading ? (
            <div className="my-repairs-state" role="status">Načítám vaše opravy…</div>
          ) : error ? (
            <div className="my-repairs-state my-repairs-error" role="alert">
              <AlertCircle size={20} />
              <div>
                <strong>Přehled oprav se nepodařilo načíst</strong>
                <p>{error}</p>
                {!session?.token && (
                  <Link className="button button-primary" to="/login" state={{ from: '/my-repairs' }}>
                    Přihlásit se
                  </Link>
                )}
                <button className="button button-secondary" type="button" onClick={() => loadRepairs()}>
                  <RefreshCw size={16} /> Zkusit znovu
                </button>
              </div>
            </div>
          ) : visibleRepairs.length === 0 ? (
            <div className="my-repairs-empty">
              <CalendarDays size={34} />
              <h2>{repairs.length === 0 ? 'Zatím nemáte žádné opravy' : 'V této kategorii nemáte žádné opravy'}</h2>
              <p>{repairs.length === 0
                ? 'Projděte dostupné požadavky a nabídněte pomoc.'
                : 'Zkuste zobrazit jinou skupinu oprav.'}</p>
              {repairs.length === 0 && (
                <Link className="button button-primary" to="/requests">Prohlédnout dostupné opravy</Link>
              )}
            </div>
          ) : (
            <div className="my-repairs-list">
              {visibleRepairs.map((item, index) => {
                const status = statusInfo(item.requestStatus);
                return (
                  <article className="my-repair-card" key={item.id ?? index}>
                    <div className="my-repair-photo">
                      {item.picture
                        ? <img src={item.picture} alt={item.name || 'Fotografie opravovaného předmětu'} loading="lazy" />
                        : <Wrench size={24} aria-hidden="true" />}
                    </div>
                    <div className="my-repair-main">
                      <h2>{item.name || 'Požadavek na opravu'}</h2>
                      <div className="my-repair-meta">
                        <span><CalendarDays size={14} /> {item.category || 'Ostatní'} · Vytvořeno {formatDate(item.creationDate)}</span>
                        <span><UserRound size={14} /> {requesterName(item)}</span>
                      </div>
                    </div>
                    <div className="my-repair-status-column">
                      <span className={`my-repair-status ${status.className}`}>{status.label}</span>
                      {String(item.requestStatus || '').toLowerCase() === 'completed' && item.closeDate
                        ? <small><CheckCircle2 size={13} /> Dokončeno {formatDate(item.closeDate)}</small>
                        : null}
                      <button className="button button-secondary my-repair-detail-disabled" type="button" disabled title="Backend zatím neposkytuje detail přiřazené opravy.">Zobrazit detail</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
