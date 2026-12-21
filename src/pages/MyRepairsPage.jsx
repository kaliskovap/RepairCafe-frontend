import { resolveRepairRequestPictureUrl } from '../api/repairRequests.js';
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
import { fetchRepairRequests, updateRepairRequest } from '../api/repairRequests.js';
import { REQUEST_STATUS, normalizeRequestStatus, getRequestStatusInfo } from '../utils/requestStatus.js';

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
  return getRequestStatusInfo(value);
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
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function loadRepairs(signal) {
    if (!session?.token) {
      setError('Pro zobrazení vlastních oprav se musíte přihlásit.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchRepairRequests({
        token: session.token,
        typeOfRequests: 'assignedToMe',
        signal,
      });
      setRepairs(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setRepairs([]);
        setError(err.message || 'Opravy se nepodařilo načíst.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadRepairs(controller.signal);
    return () => controller.abort();
  }, [session?.token]);

  async function changeStatus(item, requestStatus) {
    setBusyId(item.id); setActionError('');
    try {
      await updateRepairRequest({ token: session.token, idRequest: item.id, requestStatus, repairStatusDescription: '-' });
      await loadRepairs();
    } catch (e) { setActionError(e.message || 'Stav opravy se nepodařilo změnit.'); }
    finally { setBusyId(null); }
  }

  const visibleRepairs = useMemo(() => {
    if (filter === 'all') return repairs;
    return repairs.filter((item) => normalizeRequestStatus(item.requestStatus) === (filter === 'completed' ? REQUEST_STATUS.CLOSED : filter));
  }, [repairs, filter]);

  return (
    <main className="page-area my-repairs-page">
      <div className="my-repairs-layout">
        <section className="my-repairs-main">
          <div className="my-repairs-heading">
            <div>
              <h1>Moje opravy</h1>
              <p>Přehled oprav, o které se staráte jako dobrovolník.</p>
            </div>
          </div>

          <nav className="my-repairs-filter-nav" aria-label="Filtrovat opravy">
            <Link className={filter === 'all' ? 'active' : ''} to="/my-repairs">Všechny opravy</Link>
            <Link className={filter === 'planned' ? 'active' : ''} to="/my-repairs?filter=planned">Naplánované</Link>
            <Link className={filter === 'completed' ? 'active' : ''} to="/my-repairs?filter=completed">Dokončené</Link>
          </nav>
          {actionError && <div className="my-repairs-state my-repairs-error" role="alert">{actionError}</div>}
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
              {repairs.length === 0 && (
                <p>Projděte dostupné požadavky a nabídněte pomoc.</p>
              )}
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
                        ? <img src={resolveRepairRequestPictureUrl(item.picture)} alt={item.name || 'Fotografie opravovaného předmětu'} loading="lazy" />
                        : <Wrench size={24} aria-hidden="true" />}
                    </div>
                    <div className="my-repair-main">
                      <h2><Link to={`/requests/${item.id}`} state={{ from: '/my-repairs', fromLabel: 'Moje opravy' }}>{item.name || 'Požadavek na opravu'}</Link></h2>
                      <div className="my-repair-meta">
                        <span><CalendarDays size={14} /> {item.category || 'Ostatní'} · Vytvořeno {formatDate(item.creationDate)}</span>
                        <span><UserRound size={14} /> {requesterName(item)}</span>
                      </div>
                    </div>
                    <div className="my-repair-status-column">
                      <span className={`my-repair-status ${status.className}`}>{status.label}</span>
                      {normalizeRequestStatus(item.requestStatus) === REQUEST_STATUS.CLOSED && item.closeDate
                        ? <small><CheckCircle2 size={13} /> Dokončeno {formatDate(item.closeDate)}</small>
                        : null}
                      {normalizeRequestStatus(item.requestStatus) === REQUEST_STATUS.PLANNED && <button className="button button-secondary" type="button" disabled={busyId === item.id} onClick={() => changeStatus(item, 'closed')}>{busyId === item.id ? 'Ukládám…' : 'Uzavřít opravu'}</button>}
                      {normalizeRequestStatus(item.requestStatus) === REQUEST_STATUS.PLANNED && <button className="button button-secondary" type="button" disabled={busyId === item.id} onClick={() => changeStatus(item, 'public')}>Uvolnit požadavek</button>}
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
