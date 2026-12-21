import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';



export default function AdminRequestsPage() {
  const { session } = useAuth();
  if (!session?.token) return <Navigate to="/login" replace />;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <main className="page-area admin-layout admin-requests-layout">
      
      <section className="admin-content">
        <div className="page-title admin-requests-title">
          <div>
            <span className="eyebrow">SPRÁVA PLATFORMY</span>
            <h1>Správa požadavků</h1>
            <p>Centrální přehled požadavků vytvořených uživateli Repair Café.</p>
          </div>
        </div>

        <section className="admin-requests-unavailable" role="status">
          <div>
            <h2>Správa požadavků</h2>
            <p>Backend aktuálně neposkytuje endpoint pro načtení všech požadavků administrátorem. Existující endpointy vracejí pouze vlastní, veřejné nebo přiřazené požadavky.</p>
          </div>
        </section>
      </section>
    </main>
  );
}
