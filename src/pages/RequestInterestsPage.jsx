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
            <strong>Zájemci o opravu</strong>
            <p>Evidence zájemců zatím není napojena: backend nemá endpoint ani databázovou tabulku pro zájem o konkrétní opravu.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
