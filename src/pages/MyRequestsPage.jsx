import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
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
  const status = String(value || '').toLowerCase();
  if (status === 'open') return { label: 'Otevřeno', className: 'open' };
  if (status === 'planned') return { label: 'Naplánováno', className: 'planned' };
  if (status === 'completed') return { label: 'Dokončeno', className: 'completed' };
  if (status === 'cancelled' || status === 'canceled') return { label: 'Zrušeno', className: 'cancelled' };
  return { label: value || 'Stav není uveden', className: '' };
}

function belongsToTab(request, tab) {
  const status = String(request.requestStatus || '').toLowerCase();
  if (tab === 'all') return true;
  if (tab === 'open') return status === 'open';
  if (tab === 'planned') return status === 'planned';
  if (tab === 'closed') return ['completed', 'cancelled', 'canceled'].includes(status);
  return true;
}

export default function MyRequestsPage() {
  const { session } = useAuth();
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadRequests(signal) {
    if (!session?.token) {
      setError('Pro zobrazení vlastních požadavků se musíte přihlásit.');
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
        body: JSON.stringify({ typeOfRequests: 'myRequests' }),
        signal,
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
      if (response.status === 403) throw new Error('Přehled požadavků není pro tento účet dostupný.');
      if (!response.ok) throw new Error(data.message || 'Požadavky se nepodařilo načíst.');

      if (Array.isArray(data)) {
        setRequests(data);
      } else if (data.message === 'You have no repair requests') {
        setRequests([]);
      } else {
        throw new Error('Server vrátil neočekávaný formát přehledu požadavků.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Nepodařilo se spojit se serverem.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadRequests(controller.signal);
    return () => controller.abort();
  }, [session?.token]);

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
              className={tab === id ? 'active' : ''}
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
            ? 'Až vytvoříte požadavek na opravu, zobrazí se zde jeho stav a základní informace.'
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
                    ? <img src={request.picture} alt={request.name || 'Fotografie opravovaného předmětu'} loading="lazy" />
                    : <Wrench size={24} aria-hidden="true" />}
                </div>
                <div className="customer-request-main">
                  <span className="customer-request-category">{request.category || 'Ostatní'}</span>
                  <h2>{request.name || 'Požadavek na opravu'}</h2>
                  <div className="customer-request-meta">
                    <span><CalendarDays size={14} /> Vytvořeno {formatDate(request.creationDate)}</span>
                    {request.closeDate && request.closeDate !== '-' && (
                      <span><CalendarDays size={14} /> Uzavřeno {formatDate(request.closeDate)}</span>
                    )}
                  </div>
                </div>
                <span className={`customer-request-status ${status.className}`}>{status.label}</span>
              </article>
            );
          })}
        </div>
      )}
      <p className="prototype-note customer-requests-note">
        Přehled se načítá z backendu. Zobrazené informace vycházejí z polí požadavku; detail, seznam zájemců a změny stavu zatím nejsou v backendu dostupné.
      </p>
    </main>
  );
}
