import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, Tag } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';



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
