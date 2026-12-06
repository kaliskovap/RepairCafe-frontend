import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, CalendarDays, ClipboardList, LayoutDashboard, Tag, Users, Wrench } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

function AdminSidebar() {
  return (
    <aside className="filters admin-sidebar admin-requests-sidebar">
      <h2>Administrace</h2>
      <Link to="/admin"><LayoutDashboard size={19} /><span>Přehled</span></Link>
      <div className="admin-side-current"><ClipboardList size={19} /><span>Správa požadavků</span></div>
      <Link to="/admin/users"><Users size={19} /><span>Uživatelé a role</span></Link>
      <Link to="/admin/categories"><Tag size={19} /><span>Správa kategorií</span></Link>
      <Link to="/my-repairs/calendar"><CalendarDays size={19} /><span>Kalendář oprav</span></Link>
      <Link to="/requests"><Wrench size={19} /><span>Dostupné opravy</span></Link>
    </aside>
  );
}

export default function AdminRequestsPage() {
  const { session } = useAuth();
  if (!session?.token) return <Navigate to="/login" replace />;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <main className="page-area admin-layout admin-requests-layout">
      <AdminSidebar />
      <section className="admin-content">
        <div className="page-title admin-requests-title">
          <div>
            <span className="eyebrow">SPRÁVA PLATFORMY</span>
            <h1>Správa požadavků</h1>
            <p>Centrální přehled požadavků vytvořených uživateli Repair Café.</p>
          </div>
        </div>

        <section className="admin-requests-unavailable" role="status" aria-live="polite">
          <span className="admin-requests-unavailable-icon"><AlertCircle size={25} /></span>
          <div>
            <h2>Seznam všech požadavků zatím není dostupný</h2>
            <p>
              Backend nyní umí načíst pouze požadavky přihlášeného zákazníka
              (<code>myRequests</code>) nebo opravy přiřazené přihlášenému dobrovolníkovi
              (<code>assignedToMe</code>). Administrátorský přehled všech požadavků zatím
              neposkytuje.
            </p>
            <p>
              Operace pro úpravu a odstranění požadavku jsou v aktuálním backendu pouze
              založené, jejich implementace chybí. Proto zde nejsou zobrazeny falešné
              záznamy ani nefunkční akce.
            </p>
            <Link className="button button-secondary" to="/requests">
              Zobrazit dostupné opravy
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}
