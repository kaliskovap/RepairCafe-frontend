import { Link, Navigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';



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
              Backend umí načíst požadavky přihlášeného zákazníka (<code>myRequests</code>),
              opravy přiřazené přihlášenému dobrovolníkovi (<code>assignedToMe</code>) a veřejné
              požadavky (<code>public</code>). Samostatný endpoint pro administrátorský přehled
              všech požadavků zatím neposkytuje.
            </p>
            <p>
              Backend obsahuje operace pro změnu stavu a odstranění požadavku, ale tato stránka
              nemá k dispozici úplný administrátorský seznam, ze kterého by je bylo možné bezpečně
              ovládat. Veřejné požadavky jsou dostupné v sekci Dostupné opravy.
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
