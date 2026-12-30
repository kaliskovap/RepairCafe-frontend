import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveRepairRequestPictureUrl } from '../api/repairRequests.js';
import { AlertCircle, CalendarDays, ClipboardList, Plus, RefreshCw, Search, Wrench, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { fetchRepairRequests, deleteRepairRequest } from '../api/repairRequests.js';
import { REQUEST_STATUS, normalizeRequestStatus, getRequestStatusInfo } from '../utils/requestStatus.js';

const TABS = [
  { id: 'all', label: 'Všechny požadavky' },
  { id: 'open', label: 'Otevřené' },
  { id: 'planned', label: 'Naplánované' },
  { id: 'closed', label: 'Uzavřené' },
];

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

function belongsToTab(request, tab) {
  const status = normalizeRequestStatus(request.requestStatus);
  if (tab === 'all') return true;
  if (tab === 'open') return status === REQUEST_STATUS.PUBLIC;
  if (tab === 'planned') return status === REQUEST_STATUS.PLANNED;
  if (tab === 'closed') return status === REQUEST_STATUS.CLOSED;
  return true;
}

export default function MyRequestsPage() {
  const { session } = useAuth();
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  async function loadRequests(signal) {
    if (!session?.token) {
      setError('Pro zobrazení vlastních požadavků se musíte přihlásit.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchRepairRequests({
        token: session.token,
        typeOfRequests: 'myRequests',
        signal,
      });
      setRequests(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setRequests([]);
        setError(err.message || 'Požadavky se nepodařilo načíst.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadRequests(controller.signal);
    return () => controller.abort();
  }, [session?.token]);

  async function cancelRequest(request) {
    const requestId = request.id ?? request.idRequest;
    if (!requestId || deletingId !== null) return;
    const confirmed = window.confirm(`Opravdu chcete zrušit požadavek „${request.name || 'Požadavek na opravu'}“? Tato akce je nevratná.`);
    if (!confirmed) return;

    setDeletingId(String(requestId));
    setActionError('');
    try {
      await deleteRepairRequest({ token: session.token, idRequest: requestId });
      setRequests((current) => current.filter((item) => String(item.id ?? item.idRequest) !== String(requestId)));
    } catch (err) {
      setActionError(err.message || 'Požadavek se nepodařilo zrušit.');
    } finally {
      setDeletingId(null);
    }
  }

  const visibleRequests = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('cs');
    return requests.filter((request) => belongsToTab(request, tab)).filter((request) => {
      if (!normalizedQuery) return true;
      return `${request.name || ''} ${request.category || ''} ${request.description || ''}`
        .toLocaleLowerCase('cs')
        .includes(normalizedQuery);
    });
  }, [requests, tab, query]);

  return (
    <main className="page-area customer-requests-page">
      <div className="customer-requests-heading">
        <div>
          <h1>Moje požadavky</h1>
          <p>Přehled vašich oprav a jejich aktuální stav.</p>
        </div>
        <Link className="button button-primary" to="/requests/new">
          <Plus size={17} /> Vytvořit požadavek
        </Link>
      </div>

      <div className="customer-requests-toolbar">
        <div className="customer-requests-tabs" role="tablist" aria-label="Filtrovat požadavky">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? 'selected' : ''}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="customer-requests-search">
          <Search size={16} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Hledat požadavky..."
            aria-label="Hledat požadavky"
          />
        </label>
      </div>

      {actionError && <div className="customer-requests-state customer-requests-error" role="alert">{actionError}</div>}

      {loading ? (
        <div className="customer-requests-state" role="status">Načítám vaše požadavky…</div>
      ) : error ? (
        <div className="customer-requests-state customer-requests-error" role="alert">
          <AlertCircle size={21} />
          <div>
            <strong>Požadavky se nepodařilo načíst</strong>
            <p>{error}</p>
            {!session?.token && (
              <Link className="button button-primary" to="/login" state={{ from: '/my-requests' }}>
                Přihlásit se
              </Link>
            )}
            <button className="button button-secondary" type="button" onClick={() => loadRequests()}>
              <RefreshCw size={16} /> Zkusit znovu
            </button>
          </div>
        </div>
      ) : visibleRequests.length === 0 ? (
        <div className="customer-requests-empty">
          <ClipboardList size={34} />
          <h2>{requests.length === 0 ? 'Zatím nemáte žádné požadavky' : 'Žádné odpovídající požadavky'}</h2>
          <p>{requests.length === 0
            ? 'Máte doma něco rozbitého? Vytvořte svůj první požadavek a najděte dobrovolníka, který vám pomůže.'
            : 'Zkuste změnit vybraný stav nebo hledaný výraz.'}</p>
          {requests.length === 0 && (
            <Link className="button button-primary" to="/requests/new">
              <Plus size={17} /> Vytvořit požadavek
            </Link>
          )}
        </div>
      ) : (
        <div className="customer-requests-list">
          {visibleRequests.map((request, index) => {
            const status = statusInfo(request.requestStatus);
            return (
              <article className="customer-request-row" key={request.id ?? index}>
                <div className="customer-request-photo">
                  {request.picture
                    ? <img src={resolveRepairRequestPictureUrl(request.picture)} alt={request.name || 'Fotografie opravovaného předmětu'} loading="lazy" />
                    : <Wrench size={24} aria-hidden="true" />}
                </div>
                <div className="customer-request-main">
                  <h2><Link to={`/requests/${request.id}`} state={{ from: '/my-requests', fromLabel: 'Moje požadavky' }}>{request.name || 'Požadavek na opravu'}</Link></h2>
                  <p className="customer-request-summary">
                    {request.category || 'Ostatní'} · Vytvořeno {formatDate(request.creationDate)}
                  </p>
                  {request.closeDate && request.closeDate !== '-' && (
                    <p className="customer-request-summary">Uzavřeno {formatDate(request.closeDate)}</p>
                  )}
                </div>
                <span className={`customer-request-status ${status.className}`}>{status.label}</span>
                {normalizeRequestStatus(request.requestStatus) === REQUEST_STATUS.PUBLIC && (
                  <button
                    className="button button-secondary customer-request-cancel"
                    type="button"
                    disabled={deletingId === String(request.id ?? request.idRequest)}
                    onClick={() => cancelRequest(request)}
                    aria-label={`Zrušit požadavek ${request.name || ''}`}
                  >
                    <Trash2 size={16} /> {deletingId === String(request.id ?? request.idRequest) ? 'Ruším…' : 'Zrušit požadavek'}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
