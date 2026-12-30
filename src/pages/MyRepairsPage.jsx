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
import { fetchRepairRequests, updateRepairRequest, fetchCalendarData, planCalendarEvent, removeCalendarEvent } from '../api/repairRequests.js';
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
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [scheduleValues, setScheduleValues] = useState({});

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

  async function loadCalendar(signal) {
    if (!session?.token) return;
    try {
      const data = await fetchCalendarData({ token: session.token, signal });
      setCalendarEvents(data);
    } catch (err) {
      if (err.name !== 'AbortError') setActionError(err.message || 'Kalendář oprav se nepodařilo načíst.');
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadRepairs(controller.signal);
    loadCalendar(controller.signal);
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

  function getScheduleValue(item, field) {
    const id = String(item.id ?? item.idRequest);
    if (scheduleValues[id]?.[field]) return scheduleValues[id][field];
    const start = new Date();
    start.setMinutes(start.getMinutes() - start.getTimezoneOffset());
    const finish = new Date(start.getTime() + 60 * 60 * 1000);
    return (field === 'startDate' ? start : finish).toISOString().slice(0, 16);
  }

  async function scheduleRepair(item) {
    const id = String(item.id ?? item.idRequest);
    const values = scheduleValues[id] || {};
    const startDate = values.startDate || getScheduleValue(item, 'startDate');
    const finishDate = values.finishDate || getScheduleValue(item, 'finishDate');
    setBusyId(id); setActionError('');
    try {
      await planCalendarEvent({ token: session.token, idRequest: id, startDate: new Date(startDate).toISOString(), finishDate: new Date(finishDate).toISOString() });
      await loadCalendar();
    } catch (e) { setActionError(e.message || 'Opravu se nepodařilo naplánovat.'); }
    finally { setBusyId(null); }
  }

  async function unscheduleRepair(item) {
    const id = String(item.id ?? item.idRequest);
    setBusyId(id); setActionError('');
    try {
      await removeCalendarEvent({ token: session.token, idRequest: id });
      await loadCalendar();
    } catch (e) { setActionError(e.message || 'Opravu se nepodařilo odebrat z kalendáře.'); }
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
                      {normalizeRequestStatus(item.requestStatus) === REQUEST_STATUS.PLANNED && (() => {
                        const requestId = String(item.id ?? item.idRequest);
                        const scheduled = calendarEvents.find((event) => String(event.idRequest) === requestId);
                        return scheduled ? (
                          <div className="my-repair-schedule">
                            <small><CalendarDays size={13} /> V kalendáři: {formatDate(scheduled.startDate)} – {formatDate(scheduled.finishDate)}</small>
                            <button className="button button-secondary" type="button" disabled={busyId === requestId} onClick={() => unscheduleRepair(item)}>Odebrat z kalendáře</button>
                          </div>
                        ) : (
                          <div className="my-repair-schedule">
                            <label>Začátek <input type="datetime-local" value={getScheduleValue(item, 'startDate')} onChange={(event) => setScheduleValues((current) => ({ ...current, [requestId]: { ...current[requestId], startDate: event.target.value } }))} /></label>
                            <label>Konec <input type="datetime-local" value={getScheduleValue(item, 'finishDate')} onChange={(event) => setScheduleValues((current) => ({ ...current, [requestId]: { ...current[requestId], finishDate: event.target.value } }))} /></label>
                            <button className="button button-primary" type="button" disabled={busyId === requestId} onClick={() => scheduleRepair(item)}>{busyId === requestId ? 'Ukládám…' : 'Přidat do kalendáře'}</button>
                          </div>
                        );
                      })()}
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
