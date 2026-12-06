import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, CalendarDays, ClipboardList, LayoutDashboard, Tag, Users, Wrench } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

function AdminSidebar() {
  return (
    <aside className="filters admin-sidebar admin-categories-sidebar">
      <h2>Administrace</h2>
      <Link to="/admin"><LayoutDashboard size={19} /><span>Přehled</span></Link>
      <Link to="/admin/requests"><ClipboardList size={19} /><span>Správa požadavků</span></Link>
      <Link to="/admin/users"><Users size={19} /><span>Uživatelé a role</span></Link>
      <div className="admin-side-current"><Tag size={19} /><span>Správa kategorií</span></div>
      <Link to="/requests"><Wrench size={19} /><span>Dostupné opravy</span></Link>
      <Link to="/my-repairs/calendar"><CalendarDays size={19} /><span>Kalendář oprav</span></Link>
    </aside>
  );
}

export default function AdminCategoriesPage() {
  const { session } = useAuth();
  if (!session?.token) return <Navigate to="/login" replace />;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <main className="page-area admin-layout admin-categories-layout">
      <AdminSidebar />
      <section className="admin-content">
        <div className="page-title admin-categories-title">
          <div>
            <span className="eyebrow">SPRÁVA PLATFORMY</span>
            <h1>Správa kategorií</h1>
            <p>Spravujte kategorie, které uživatelé vybírají při vytváření požadavků na opravu.</p>
          </div>
        </div>

        <section className="admin-categories-unavailable" role="status" aria-live="polite">
          <span className="admin-categories-unavailable-icon"><AlertCircle size={25} /></span>
          <div>
            <h2>Správa kategorií zatím není napojena na backend</h2>
            <p>
              Backend ukládá kategorii jako textové pole u požadavku, ale neposkytuje
              samostatné rozhraní pro načítání, přidávání, úpravu ani odstranění kategorií.
              V současné verzi frontend používá pevně definované volby.
            </p>
            <p>
              Aby změny kategorií byly společné pro všechny uživatele a bezpečně se
              zachovaly po obnovení stránky, je potřeba doplnit backendové API a datový
              model kategorií. Proto zde nejsou zobrazeny lokální změny, které by se
              pouze tvářily jako uložené.
            </p>
            <Link className="button button-secondary" to="/requests">
              Zobrazit dostupné opravy
            </Link>
          </div>
        </section>

        <section className="admin-categories-current">
          <h2>Aktuální volby ve formuláři</h2>
          <p>Tyto hodnoty jsou nyní definované přímo ve frontendu, nikoli načítané z administrace.</p>
          <div className="admin-categories-chips">
            {['Elektronika', 'Jízdní kola', 'Nábytek', 'Ostatní'].map((category) => (
              <span key={category}><Tag size={14} />{category}</span>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
