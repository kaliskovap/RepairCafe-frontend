import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, HandHeart, Search, Wrench } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';

const steps = [
  {
    icon: Search,
    title: 'Vyberte si opravu',
    description: 'Projděte dostupné požadavky a najděte věc, s jejíž opravou dokážete pomoci.',
  },
  {
    icon: HandHeart,
    title: 'Nabídněte svou pomoc',
    description: 'Otevřete detail požadavku a odešlete nezávazný zájem. Můžete připojit krátkou zprávu.',
  },
  {
    icon: Wrench,
    title: 'Domluvte se na opravě',
    description: 'Pokud si vás zadavatel vybere, domluvíte společně termín a pustíte se do opravy.',
  },
];

export default function VolunteerInfoPage() {
  const { session } = useAuth();
  return (
    <main className="volunteer-info-page">
      <div className="volunteer-info-shell">
        <Link className="volunteer-info-back" to="/">
          <ArrowLeft size={17} /> Zpět na úvodní stránku
        </Link>
        <header className="volunteer-info-heading">
          <span className="eyebrow">CHCI POMÁHAT</span>
          <h1>Umíte něco opravit? Podělte se o své zkušenosti.</h1>
          <p>
            V Repair Café propojujeme lidi, kteří chtějí dát svým věcem druhou šanci, s těmi,
            kteří jim s opravou dokážou pomoci. Zapojit se můžete podle svých možností a dovedností.
          </p>
        </header>

        <section className="volunteer-info-steps" aria-labelledby="volunteer-steps-title">
          <h2 id="volunteer-steps-title">Jak se zapojit</h2>
          <div className="volunteer-info-grid">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <article className="volunteer-info-card" key={title}>
                <span className="volunteer-info-number">0{index + 1}</span>
                <span className="volunteer-info-icon"><Icon size={25} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <aside className="volunteer-info-note">
          <CheckCircle2 size={22} />
          <div>
            <strong>Pomáhejte v rámci svých možností</strong>
            <p>Nemusíte umět opravit všechno. Vyberte si pouze ty požadavky, u kterých si na opravu troufáte.</p>
          </div>
        </aside>

        <div className="volunteer-info-actions">
          <Link className="button button-primary" to="/requests">
            Prohlédnout dostupné opravy <ArrowRight size={17} />
          </Link>
          {!session && <Link className="button button-secondary" to="/login">Přihlásit se</Link>}
          {session && <Link className="button button-secondary" to="/my-repairs">Moje opravy</Link>}
        </div>
      </div>
    </main>
  );
}
