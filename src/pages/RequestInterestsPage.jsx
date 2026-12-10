import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function RequestInterestsPage() {
  const { id } = useParams();
  return (
    <main className="page-area">
      <section className="interests-content" role="status">
        <Link className="detail-back" to={`/requests/${id}`}>
          <ArrowLeft size={17} /> Zpět na detail požadavku
        </Link>
        <div className="interests-message" role="status">
          <AlertCircle size={20} />
          <div>
            <strong>Evidence zájemců zatím není dostupná</strong>
            <p>Backend neposkytuje endpoint pro načtení zájemců ani pro výběr dobrovolníka. Tato stránka proto nezobrazuje lokální ukázkové údaje.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
