import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RequestsPage() {
  return (
    <main className="page-area available-page">
      <div className="available-layout">
        <section className="available-results" aria-labelledby="available-heading">
          <div className="available-results-head">
            <div>
              <h1 id="available-heading">Dostupné opravy</h1>
              <p>Najděte požadavek, se kterým můžete pomoci.</p>
            </div>
          </div>
          <div className="available-empty" role="status">
            <AlertCircle size={25} />
            <h2>Seznam dostupných oprav zatím není napojený na databázi</h2>
            <p>Backend v aktuální verzi neposkytuje endpoint pro načtení veřejných požadavků. Nezobrazujeme proto ukázkové záznamy, které by mohly působit jako skutečné požadavky.</p>
            <Link className="btn-primary" to="/my-repairs">Přejít na moje opravy</Link>
          </div>
          <p className="prototype-note">Vyhledávání, filtrování a řazení bude možné zapnout po doplnění veřejného API endpointu.</p>
        </section>
      </div>
    </main>
  );
}
