import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, HandHeart, Search, Wrench, AlertCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { createVolunteerProfile, fetchCategories } from '../api/repairRequests.js';

const steps = [
  { icon: Search, title: 'Vyberte si opravu', description: 'Projděte dostupné požadavky a najděte věc, s jejíž opravou dokážete pomoci.' },
  { icon: HandHeart, title: 'Nabídněte svou pomoc', description: 'Po schválení dobrovolnického profilu můžete přebírat veřejné požadavky.' },
  { icon: Wrench, title: 'Domluvte se na opravě', description: 'Po převzetí požadavku se spojíte se zadavatelem a domluvíte další postup.' },
];

export default function VolunteerInfoPage() {
  const { session } = useAuth();
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!session?.token || session?.user?.role !== 'user') return;
    const controller = new AbortController();
    fetchCategories({ token: session.token, signal: controller.signal }).then((items) => {
      setCategories(items); setCategory(items[0]?.category || '');
    }).catch((e) => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, [session?.token, session?.user?.role]);
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError(''); setNotice('');
    try {
      const result = await createVolunteerProfile({ token: session.token, category, description: description.trim() });
      setNotice(result?.message || 'Žádost o dobrovolnický profil byla odeslána ke schválení.');
    } catch (e) { setError(e.message || 'Žádost se nepodařilo odeslat.'); }
    finally { setLoading(false); }
  }
  return <main className="volunteer-info-page"><div className="volunteer-info-shell">
    <Link className="volunteer-info-back" to="/"><ArrowLeft size={17}/> Zpět na úvodní stránku</Link>
    <header className="volunteer-info-heading"><span className="eyebrow">CHCI POMÁHAT</span><h1>Umíte něco opravit? Podělte se o své zkušenosti.</h1><p>V Repair Café propojujeme lidi, kteří chtějí dát svým věcem druhou šanci, s těmi, kteří jim s opravou dokážou pomoci. Zapojit se můžete podle svých možností a dovedností.</p></header>
    <section className="volunteer-info-steps"><h2>Jak se zapojit</h2><div className="volunteer-info-grid">{steps.map(({icon:Icon,title,description},i)=><article className="volunteer-info-card" key={title}><span className="volunteer-info-number">0{i+1}</span><span className="volunteer-info-icon"><Icon size={25}/></span><h3>{title}</h3><p>{description}</p></article>)}</div></section>
    <aside className="volunteer-info-note"><CheckCircle2 size={22}/><div><strong>Pomáhejte v rámci svých možností</strong><p>Nemusíte umět opravit všechno. Vyberte si pouze ty požadavky, u kterých si na opravu troufáte.</p></div></aside>
    {session?.user?.role === 'user' && <section className="admin-categories-current"><h2>Požádat o dobrovolnický profil</h2><p>Žádost odešlete administrátorovi ke schválení. Po schválení získáte roli dobrovolníka.</p>{error && <p className="create-form-error" role="alert"><AlertCircle size={16}/> {error}</p>}{notice && <p role="status">{notice}</p>}<form onSubmit={submit}><label className="field">Oblast, které se chcete věnovat<select value={category} onChange={e=>setCategory(e.target.value)} required disabled={!categories.length}>{categories.map(c=><option key={c.id} value={c.category}>{c.category}</option>)}</select></label><label className="field">Popište své zkušenosti a dovednosti<textarea rows={4} value={description} onChange={e=>setDescription(e.target.value)} required maxLength={1500}/></label><button className="button button-primary" disabled={loading || !categories.length}>{loading ? 'Odesílám…' : 'Odeslat žádost'}</button></form></section>}
    {session?.user?.role === 'volunteer' && <div className="volunteer-info-actions"><Link className="button button-primary" to="/requests">Zobrazit dostupné opravy <ArrowRight size={17}/></Link></div>}
    {!session && <div className="volunteer-info-actions"><Link className="button button-primary" to="/login" state={{from:'/volunteer'}}>Přihlásit se a požádat o profil <ArrowRight size={17}/></Link></div>}
  </div></main>;
}
