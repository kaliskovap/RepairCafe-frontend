import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AlertCircle, Check, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import { decideVolunteerProfile, fetchVolunteerProfiles } from '../api/repairRequests.js';

export default function AdminVolunteerProfilesPage() {
  const { session } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = useCallback(async (signal) => {
    setLoading(true); setError('');
    try { setProfiles(await fetchVolunteerProfiles({ token: session.token, signal })); }
    catch (e) { if (e.name !== 'AbortError') setError(e.message || 'Žádosti se nepodařilo načíst.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [session?.token]);
  useEffect(() => { if (!session?.token || session?.user?.role !== 'admin') return; const c = new AbortController(); load(c.signal); return () => c.abort(); }, [load, session?.token, session?.user?.role]);
  async function decide(item, decision) {
    setBusyId(item.userId); setError(''); setNotice('');
    try { const result = await decideVolunteerProfile({ token: session.token, idUser: item.userId, decision }); setNotice(result?.message || 'Rozhodnutí bylo uloženo.'); await load(); }
    catch (e) { setError(e.message || 'Rozhodnutí se nepodařilo uložit.'); }
    finally { setBusyId(null); }
  }
  if (!session?.token) return <Navigate to="/login" replace/>;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace/>;
  const pending = profiles.filter(p => !p.enabled);
  return <main className="page-area admin-layout admin-categories-layout"><AdminSidebar/><section className="admin-content"><div className="page-title"><div><span className="eyebrow">SPRÁVA PLATFORMY</span><h1>Žádosti o dobrovolnický profil</h1><p>Schválení změní roli uživatele na dobrovolníka.</p></div></div>
    {error && <div className="admin-users-feedback admin-users-error" role="alert"><AlertCircle size={17}/> {error}</div>}{notice && <div className="admin-users-feedback admin-users-success" role="status">{notice}</div>}
    <section className="admin-categories-current"><div className="admin-category-list-head"><h2>Čekající žádosti ({pending.length})</h2><button className="button button-secondary" onClick={()=>load()} disabled={loading}><RefreshCw size={15}/> Obnovit</button></div>
    {loading ? <p>Načítám žádosti…</p> : pending.length === 0 ? <p>Nejsou zde žádné čekající žádosti.</p> : <div className="admin-volunteer-list">{pending.map(item=><article className="admin-volunteer-item" key={item.userId}><div><strong>{item.name}</strong><p>{item.email} · {item.category}</p><p>{item.description}</p></div><div className="admin-volunteer-actions"><button className="button button-primary" disabled={busyId===item.userId} onClick={()=>decide(item,true)}><Check size={15}/> Schválit</button><button className="button button-secondary" disabled={busyId===item.userId} onClick={()=>decide(item,false)}><X size={15}/> Zamítnout</button></div></article>)}</div>}</section>
  </section></main>;
}
