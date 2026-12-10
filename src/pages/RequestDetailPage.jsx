import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function RequestDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const returnTo = location.state?.from || '/requests';
  const returnLabel = location.state?.fromLabel || 'Dostupné opravy';

  return (
    <main className="page-area request-detail-page">
      <div className="request-detail-content">
        <Link className="backlink" to={returnTo}>
          <ArrowLeft size={17} /> Zpět na {returnLabel}
        </Link>
        <section className="empty-panel" role="status">
          <AlertCircle size={25} />
          <h1>Detail požadavku není dostupný</h1>
          <p>Požadavek #{id} nelze načíst, protože backend zatím neposkytuje endpoint pro detail konkrétního požadavku.</p>
          <Link className="button button-primary" to={returnTo}>Zpět na {returnLabel}</Link>
        </section>
      </div>
    </main>
  );
}
