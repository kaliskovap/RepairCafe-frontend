import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, Plus, RefreshCw, Tag, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';
import { fetchCategories, createCategory, deleteCategory } from '../api/repairRequests.js';

export default function AdminCategoriesPage() {
  const { session } = useAuth();
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = useCallback(async (signal) => {
    setLoading(true); setError('');
    try { setCategories(await fetchCategories({ token: session.token, signal })); }
    catch (e) { if (e.name !== 'AbortError') setError(e.message || 'Kategorie se nepodařilo načíst.'); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [session?.token]);
  useEffect(() => { const c = new AbortController(); load(c.signal); return () => c.abort(); }, [load]);
  async function add(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { await createCategory({ token: session.token, category: category.trim(), description: description.trim() }); setCategory(''); setDescription(''); setNotice('Kategorie byla vytvořena.'); await load(); }
    catch (e) { setError(e.message || 'Kategorii se nepodařilo vytvořit.'); }
    finally { setBusy(false); }
  }
  async function remove(item) {
    if (!window.confirm(`Opravdu odstranit kategorii „${item.category}“?`)) return;
    setBusy(true); setError(''); setNotice('');
    try { await deleteCategory({ token: session.token, idCategory: item.id }); setNotice('Kategorie byla odstraněna.'); await load(); }
    catch (e) { setError(e.message || 'Kategorii se nepodařilo odstranit.'); }
    finally { setBusy(false); }
  }
  if (!session?.token) return <Navigate to="/login" replace/>;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace/>;
  return <main className="page-area admin-layout admin-categories-layout"><AdminSidebar/><section className="admin-content">
    <div className="page-title admin-categories-title"><div><span className="eyebrow">SPRÁVA PLATFORMY</span><h1>Správa kategorií</h1><p>Kategorie se načítají a ukládají v databázi backendu.</p></div></div>
    {error && <div className="admin-users-feedback admin-users-error" role="alert"><AlertCircle size={17}/> {error}</div>}
    {notice && <div className="admin-users-feedback admin-users-success" role="status">{notice}</div>}
    <section className="admin-categories-current"><h2><Plus size={17}/> Přidat kategorii</h2><form onSubmit={add} className="admin-category-form"><label className="field">Název<input value={category} onChange={e=>setCategory(e.target.value)} required maxLength={80}/></label><label className="field">Popis<input value={description} onChange={e=>setDescription(e.target.value)} required maxLength={500}/></label><button className="button button-primary" disabled={busy}><Plus size={16}/> Přidat</button></form></section>
    <section className="admin-categories-current"><div className="admin-category-list-head"><h2>Existující kategorie</h2><button className="button button-secondary" onClick={()=>load()} disabled={loading || busy}><RefreshCw size={15}/> Obnovit</button></div>
    {loading ? <p>Načítám kategorie…</p> : categories.length === 0 ? <p>V databázi zatím nejsou žádné kategorie.</p> : <div className="admin-categories-chips">{categories.map(item=><span key={item.id}><Tag size={14}/>{item.category}<button type="button" title={`Odstranit ${item.category}`} disabled={busy} onClick={()=>remove(item)}><Trash2 size={14}/></button></span>)}</div>}
    <p className="muted">Poznámka: backend při vytváření požadavku ověřuje, že vybraná kategorie existuje.</p></section>
    <Link className="button button-secondary" to="/requests">Zobrazit dostupné opravy</Link>
  </section></main>;
}
