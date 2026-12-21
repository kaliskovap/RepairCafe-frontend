import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle, CalendarDays, Mail, Phone, Tag, UserRound, Wrench, RefreshCw } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { fetchRepairRequestById, resolveRepairRequestPictureUrl, updateRepairRequest } from '../api/repairRequests.js';
import { getRequestStatusInfo, normalizeRequestStatus, REQUEST_STATUS } from '../utils/requestStatus.js';

function formatDate(value) {
  if (!value || value === '-') return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium' }).format(date);
}

export default function RequestDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { session } = useAuth();
  const returnTo = location.state?.from || '/requests';
  const returnLabel = location.state?.fromLabel || 'Dostupné opravy';
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load(signal) {
    if (!session?.token) { setError('Pro zobrazení detailu se přihlaste.'); setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const item = await fetchRepairRequestById({ token: session.token, idRequest: id, role: session.user?.role, signal });
      setRequest(item);
    } catch (e) { if (e.name !== 'AbortError') setError(e.message || 'Detail požadavku se nepodařilo načíst.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }

  useEffect(() => { const controller = new AbortController(); load(controller.signal); return () => controller.abort(); }, [id, session?.token, session?.user?.role]);

  const isOwner = String(request?.idUser) === String(session?.user?.id);
  const isAssigned = String(request?.idVolunteer) === String(session?.user?.id);
  const canSeeContact = isOwner || isAssigned;
  const canClaim = session?.user?.role === 'volunteer' && normalizeRequestStatus(request?.requestStatus) === REQUEST_STATUS.PUBLIC;
  async function claim() {
    setBusy(true); setActionError('');
    try {
      await updateRepairRequest({ token: session.token, idRequest: id, requestStatus: 'planned', repairStatusDescription: '-' });
      await load();
    } catch (e) { setActionError(e.message || 'Požadavek se nepodařilo převzít.'); }
    finally { setBusy(false); }
  }

  return <main className="page-area request-detail-page"><div className="request-detail-content">
    <Link className="backlink" to={returnTo}><ArrowLeft size={17} /> Zpět na {returnLabel}</Link>
    {loading ? <section className="empty-panel" role="status">Načítám detail požadavku…</section> : error ? <section className="empty-panel" role="alert"><AlertCircle size={25}/><h1>Detail požadavku</h1><p>{error}</p><button className="button button-secondary" onClick={() => load()}><RefreshCw size={16}/> Zkusit znovu</button></section> : request && <section className="panel request-detail-card">
      <div className="request-detail-media">{request.picture ? <img src={resolveRepairRequestPictureUrl(request.picture)} alt={request.name || 'Předmět k opravě'}/> : <Wrench size={34}/>}</div>
      <div className="request-detail-body"><span className="eyebrow">DETAIL POŽADAVKU #{request.id}</span><h1>{request.name}</h1>
        <p><Tag size={15}/> {request.category || 'Ostatní'} · <CalendarDays size={15}/> {formatDate(request.creationDate)}</p>
        <p className="request-detail-description">{request.description}</p>
        <p><strong>Stav:</strong> {getRequestStatusInfo(request.requestStatus).label}</p>
        {request.repairStatusDescription && request.repairStatusDescription !== '-' && <p>{request.repairStatusDescription}</p>}
        <p><UserRound size={15}/> {request.userName || 'Zadavatel'}</p>
        {canSeeContact && <section className="request-detail-contact"><h2>Kontaktní údaje</h2>{request.email && <p><Mail size={15}/> <a href={`mailto:${request.email}`}>{request.email}</a></p>}{request.phone && <p><Phone size={15}/> <a href={`tel:${request.phone}`}>{request.phone}</a></p>}</section>}
        {actionError && <p className="create-form-error" role="alert">{actionError}</p>}
        {canClaim && <button className="button button-primary" disabled={busy} onClick={claim}>{busy ? 'Přebírám…' : 'Převzít opravu'}</button>}
      </div>
    </section>}
  </div></main>;
}
