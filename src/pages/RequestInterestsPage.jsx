import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Coffee, AlertCircle } from 'lucide-react';
import { sampleRequests } from '../data/requests.js';

export default function RequestInterestsPage() {
  const { id } = useParams();
  const request = sampleRequests.find((item) => item.id === id);

  if (!request) {
    return (
      <main className="interests-state">
        <h1>Požadavek nebyl nalezen</h1>
        <Link className="button button-primary" to="/requests">Zpět na požadavky</Link>
      </main>
    );
  }

  return (
    <div className="browse-page">
      <header className="browse-header">
        <Link className="brand" to="/">
          <span className="brand-mark"><Coffee /></span>
          <b>Repair Café</b>
        </Link>
        <nav><Link to="/requests">Požadavky na opravu</Link></nav>
      </header>
      <main className="interests-content">
        <Link className="detail-back" to={`/requests/${id}`}>
          <ArrowLeft size={17} /> Zpět na detail požadavku
        </Link>
        <div className="interests-heading">
          <span className="eyebrow">SPRÁVA POŽADAVKU</span>
          <h1>Zájemci o opravu</h1>
          <p>Dobrovolníci, kteří nabídli pomoc s požadavkem „{request.name}“.</p>
        </div>
        <div className="interests-message" role="status">
          <AlertCircle size={20} />
          <div>
            <strong>Evidence zájemců zatím není dostupná</strong>
            <p>Aktuální backend neobsahuje endpoint pro načtení zájemců ani pro výběr dobrovolníka. Frontend proto zatím nepředpokládá strukturu těchto dat.</p>
          </div>
        </div>
      </main>
      <footer className="request-footer">Repair Café · Komunitní opravy</footer>
    </div>
  );
}
