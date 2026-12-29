import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { RefreshCw, Trash2, ClipboardList } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { deleteAuditLog, fetchAuditLog } from '../api/repairRequests.js';

function toLocalInputValue(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
function formatTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value ?? '—') : new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeStyle: 'medium' }).format(date);
}

export default function AdminAuditLogPage() {
  const { session } = useAuth();
  const now = new Date();
  const [startDate, setStartDate] = useState(() => toLocalInputValue(new Date(now.getTime() - 7 * 86400000)));
  const [endDate, setEndDate] = useState(() => toLocalInputValue(now));
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [deleting, setDeleting] = useState(false);

  const range = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (!startDate || !endDate || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }, [startDate, endDate]);

  const loadRecords = useCallback(async (signal) => {
    if (!session?.token || !range) {
      setError('Vyberte platný začátek a konec období.');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError('Začátek období musí být před jeho koncem.');
      return;
    }
    setLoading(true); setError(''); setMessage('');
    try {
      setRecords(await fetchAuditLog({ token: session.token, ...range, signal }));
    } catch (err) {
      if (err?.name !== 'AbortError') setError(err.message || 'Auditní log se nepodařilo načíst.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [session?.token, startDate, endDate, range]);

  useEffect(() => {
    if (!session?.token || session?.user?.role !== 'admin') return undefined;
    const controller = new AbortController();
    loadRecords(controller.signal);
    return () => controller.abort();
  }, [loadRecords, session?.token, session?.user?.role]);

  async function handleDelete() {
    if (!window.confirm('Opravdu chcete trvale smazat všechny auditní záznamy ve vybraném období?')) return;
    setDeleting(true); setError(''); setMessage('');
    try {
      const result = await deleteAuditLog({ token: session.token, ...range });
      await loadRecords();
      setMessage(result?.message || 'Auditní záznamy byly odstraněny.');
    } catch (err) {
      setError(err.message || 'Auditní záznamy se nepodařilo odstranit.');
    } finally { setDeleting(false); }
  }

  if (!session?.token) return <Navigate to="/login" replace />;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace />;

  return <main className="page-area admin-layout admin-users-layout"><section className="admin-content">
    <div className="page-title"><div><span className="eyebrow">SPRÁVA PLATFORMY</span><h1>Auditní log</h1><p>Události zaznamenané v systému ve zvoleném období.</p></div><div className="admin-users-total"><ClipboardList size={19}/><strong>{records.length}</strong><span>záznamů</span></div></div>
    <div className="audit-log-filters">
      <label>Od<input type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)}/></label>
      <label>Do<input type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)}/></label>
      <button className="button button-secondary" onClick={() => loadRecords()} disabled={loading}><RefreshCw size={16}/> {loading ? 'Načítám…' : 'Obnovit'}</button>
      <button className="button button-secondary audit-log-delete" onClick={handleDelete} disabled={loading || deleting || !records.length || !range}><Trash2 size={16}/> {deleting ? 'Mažu…' : 'Smazat období'}</button>
    </div>
    {error && <div className="admin-users-feedback admin-users-error" role="alert">{error}</div>}
    {message && <div className="admin-users-feedback admin-users-success" role="status">{message}</div>}
    {loading ? <div className="admin-users-state">Načítám auditní záznamy…</div> : records.length ? <div className="admin-users-table-wrap audit-log-table-wrap"><table className="admin-users-table audit-log-table"><thead><tr><th>Čas</th><th>Událost</th></tr></thead><tbody>{records.map((record, index) => <tr key={record.id ?? `${record.timestamp}-${index}`}><td>{formatTimestamp(record.timestamp)}</td><td>{record.message || '—'}</td></tr>)}</tbody></table><div className="admin-users-result-count">Zobrazeno {records.length} záznamů</div></div> : !error && <div className="admin-users-empty"><ClipboardList size={28}/><h2>V tomto období nejsou žádné záznamy</h2><p>Změňte časový rozsah a zkuste načtení znovu.</p></div>}
  </section></main>;
}
