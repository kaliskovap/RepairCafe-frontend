import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Grid2X2,
  Wrench,
  CalendarDays,
  UserRound,
  ArrowRight,
} from 'lucide-react';
import { sampleRequests } from '../data/requests.js';
import radioPhoto from '../assets/radio.jpg';
import drawerPhoto from '../assets/drawer.jpg';

// Lokální fotografie patří k ukázkovým záznamům; nejde o další pole API.
const requestPhotos = {
  '1': radioPhoto,
  '6': drawerPhoto,
};

const categories = ['Všechny opravy', 'Elektronika', 'Jízdní kola', 'Nábytek', 'Ostatní'];
function formatDate(value) {
  if (!value) return '—';
  const raw = String(value);
  const parsed = /^\d{4}-\d{2}-\d{2}/.test(raw)
    ? new Date(`${raw.slice(0, 10)}T12:00:00`)
    : new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'short', year: 'numeric' });
}

function RequestCard({ request }) {
  const image = request.picture || requestPhotos[String(request.id)];
  const creatorName = request.creator?.name || '—';

  return (
    <article className="available-card">
      <div className="available-card-photo">
        {image ? <img src={image} alt={request.name || 'Fotografie opravovaného předmětu'} loading="lazy" /> : <div className="available-photo-placeholder"><Wrench size={28} /></div>}
        <span className="available-open-badge">Otevřeno</span>
      </div>
      <div className="available-card-content">
        <span className="available-category"><Wrench size={13} />{request.category || 'Ostatní'}</span>
        <h2>{request.name || 'Požadavek na opravu'}</h2>
        <p>{request.description || 'K tomuto požadavku zatím nebyl přidán popis.'}</p>
        <div className="available-card-meta">
          <span><CalendarDays size={13} />{formatDate(request.creationDate)}</span>
          <span><UserRound size={13} />{creatorName}</span>
        </div>
        <Link className="btn-primary available-card-button" to={`/requests/${request.id}`} state={{ from: '/requests', fromLabel: 'Dostupné opravy' }}>
          Zobrazit detail <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export default function RequestsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [sort, setSort] = useState('newest');

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('cs');
    return sampleRequests
      .filter((request) => String(request.requestStatus || '').toLowerCase() === 'open')
      .filter((request) => category === categories[0] || request.category === category)
      .filter((request) => {
        if (!normalizedQuery) return true;
        const creatorName = request.creator?.name || '';
        return `${request.name || ''} ${request.description || ''} ${request.category || ''} ${creatorName}`
          .toLocaleLowerCase('cs')
          .includes(normalizedQuery);
      })
      .sort((a, b) => sort === 'newest'
        ? Number(b.id) - Number(a.id)
        : Number(a.id) - Number(b.id));
  }, [query, category, sort]);

  return (
    <main className="page-area available-page">
      <div className="available-layout">
        <aside className="available-filters" aria-label="Filtry oprav">
          <b className="available-filter-heading">Vyhledávání</b>
          <label className="available-search">
            <Search size={16} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Hledat požadavky..."
              aria-label="Hledat požadavky"
            />
          </label>
          <hr />
          <b className="available-filter-heading">Kategorie</b>
          <div className="available-filter-options">
            {categories.map((item, index) => (
              <button
                key={item}
                type="button"
                className={category === item ? 'chosen' : ''}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                <span>{index === 0 ? <Grid2X2 size={15} /> : <Wrench size={15} />}</span>
                {item}
              </button>
            ))}
          </div>
          <hr />
          <b className="available-filter-heading">Stav požadavku</b>
          <div className="available-status-counts" aria-label="Počty požadavků podle stavu v ukázkovém demu">
            <span><i className="available-dot open" />Otevřeno</span><b>12</b>
            <span><i className="available-dot planned" />Naplánováno</span><b>0</b>
            <span><i className="available-dot done" />Dokončeno</span><b>0</b>
          </div>
        </aside>

        <section className="available-results">
          <div className="available-results-head">
            <div>
              <h1>Dostupné opravy</h1>
              <p>Najděte něco, s čím můžete pomoci.</p>
            </div>
            <label className="available-sort">
              Řadit podle:
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Nejnovější</option>
                <option value="oldest">Nejstarší</option>
              </select>
            </label>
          </div>

          {filtered.length ? (
            <div className="available-grid">
              {filtered.map((request) => <RequestCard key={request.id} request={request} />)}
            </div>
          ) : (
            <div className="available-empty">
              <Search size={25} />
              <h2>Žádné požadavky nenalezeny</h2>
              <p>Zkuste změnit kategorii nebo hledaný výraz.</p>
            </div>
          )}
          <p className="prototype-note">Ukázková data: požadavky jsou v této fázi načteny z lokálního souboru. Počty stavů v postranním panelu odpovídají vizuálnímu demu, nikoli aktuálnímu počtu záznamů v databázi.</p>
        </section>
      </div>
    </main>
  );
}
