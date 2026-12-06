import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Coffee,
  AlertCircle,
  Wrench,
  UserRound,
  ClipboardList,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

function dateLabel(value) {
  if (!value) return 'Datum vytvoření není uvedeno';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium' }).format(date);
}

function getRequester(item) {
  return item.creator?.name || 'Zadavatel';
}

export default function MyRepairsPage() {
  const { session } = useAuth();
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
      if (response.status === 401)
        throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
      if (response.status === 403)
        throw new Error('Přehled oprav je dostupný pouze uživateli s rolí dobrovolníka.');
      if (response.status === 404)
        throw new Error('Přehled vašich oprav nebyl nalezen. Ověřte prosím napojení backendu.');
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

  const visible = useMemo(() => repairs, [repairs]);

  return (
    <div className="browse-page">
      <header className="browse-header">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Coffee />
          </span>
          <b>Repair Café</b>
        </Link>
        <nav>
          <Link to="/requests">Dostupné opravy</Link>
          <span className="signed-in-label">
            {session?.user?.name || session?.user?.email || 'Dobrovolník'}
          </span>
        </nav>
      </header>
      <main className="my-repairs-content">
        <Link className="detail-back" to="/requests">
          <ArrowLeft size={17} /> Zpět na dostupné opravy
        </Link>
        <div className="my-repairs-heading">
          <span className="eyebrow">DOBROVOLNICKÁ ZÓNA</span>
          <h1>Moje opravy</h1>
          <p>Přehled požadavků, které jsou přiřazeny k vašemu dobrovolnickému účtu.</p>
        </div>

        <div className="my-repairs-calendar-link">
          <Link className="button button-secondary" to="/my-repairs/calendar">
            <CalendarDays size={17} /> Otevřít kalendář oprav
          </Link>
        </div>

        <div className="my-repairs-stats">
          <div>
            <CalendarDays />
            <strong>{repairs.length}</strong>
            <span>přiřazené požadavky</span>
          </div>
        </div>

        {loading ? (
          <div className="my-repairs-state" role="status">
            Načítám vaše opravy…
          </div>
        ) : error ? (
          <div className="interests-message interests-message-error" role="alert">
            <AlertCircle size={20} />
            <div>
              <strong>Přehled oprav se nepodařilo načíst</strong>
              <p>{error}</p>
              {!session?.token && (
                <Link className="button button-primary" to="/login" state={{ from: '/my-repairs' }}>
                  Přihlásit se
                </Link>
              )}
              <button
                className="button button-secondary"
                type="button"
                onClick={() => loadRepairs()}
              >
                <RefreshCw size={16} /> Zkusit znovu
              </button>
            </div>
          </div>
        ) : visible.length === 0 ? (
          <div className="my-repairs-empty">
            <CalendarDays size={34} />
            <h2>Zatím nemáte žádné přiřazené požadavky</h2>
            <p>Požadavky se zde zobrazí, až budou přiřazeny k vašemu účtu.</p>
            <Link className="button button-primary" to="/requests">
              Prohlédnout dostupné opravy
            </Link>
          </div>
        ) : (
          <div className="my-repairs-list">
            {visible.map((item, index) => {
              const id = item.id;
              const title = item.name;
              const category = item.category;
              const creationDate = item.creationDate;
              return (
                <article className="my-repair-card" key={id || index}>
                  <div className="my-repair-icon">
                    <Wrench size={22} />
                  </div>
                  <div className="my-repair-main">
                    <div className="my-repair-top">
                      <span className="category-label">{category}</span>
                      <span
                        className={`status ${item.requestStatus === 'planned' ? 'status-open' : ''}`}
                      >
                        {item.requestStatus}
                      </span>
                    </div>
                    <h2>{title}</h2>
                    <div className="my-repair-meta">
                      <span>
                        <UserRound size={15} /> {getRequester(item)}
                      </span>
                      <span>
                        <CalendarDays size={15} /> {dateLabel(creationDate)}
                      </span>
                    </div>
                    <div className="my-repair-footer">
                      <span>Vytvořeno</span>
                      {id ? (
                        <Link to={`/requests/${encodeURIComponent(id)}`}>
                          Zobrazit detail <ClipboardList size={16} />
                        </Link>
                      ) : (
                        <span>Detail není dostupný</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <footer className="request-footer">Repair Café · Komunitní opravy</footer>
    </div>
  );
}
