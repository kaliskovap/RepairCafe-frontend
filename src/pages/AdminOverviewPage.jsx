import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, ShieldCheck, Users, Wrench, ListChecks, Tag, HandHeart } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import AdminSidebar from '../components/AdminSidebar.jsx';



function Shortcut({ to, icon: Icon, title, description, action }) {
  return (
    <Link className="admin-overview-shortcut" to={to}>
      <span className="admin-overview-shortcut-icon"><Icon size={21} /></span>
      <span className="admin-overview-shortcut-copy"><strong>{title}</strong><small>{description}</small></span>
      <span className="admin-overview-shortcut-action">{action}<ArrowRight size={16} /></span>
    </Link>
  );
}

export default function AdminOverviewPage() {
  const { session } = useAuth();
  if (!session?.token) return <Navigate to="/login" replace />;
  if (session?.user?.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <main className="page-area admin-layout admin-overview-layout">
      <AdminSidebar />
      <section className="admin-content">
        <div className="page-title">
          <div>
            <span className="eyebrow">SPRÁVA PLATFORMY</span>
            <h1>Administrátorský přehled</h1>
            <p>Základní rozcestník pro správu Repair Café.</p>
          </div>
        </div>

        <div className="admin-overview-intro">
          <span className="admin-overview-intro-icon"><ShieldCheck size={25} /></span>
          <div>
            <h2>Vítejte v administraci</h2>
            <p>Vyberte oblast, kterou chcete spravovat. Dostupné funkce odpovídají aktuálním možnostem napojeného backendu.</p>
          </div>
        </div>

        <div className="admin-overview-shortcuts">
          <Shortcut to="/admin/requests" icon={ListChecks} title="Správa požadavků" description="Veřejné požadavky jsou dostupné v sekci Dostupné opravy; kompletní seznam všech požadavků backend neposkytuje." action="Zobrazit stav" />
          <Shortcut to="/admin/volunteers" icon={HandHeart} title="Žádosti dobrovolníků" description="Schvalovat nebo zamítat žádosti o dobrovolnický profil." action="Otevřít žádosti" />
          <Shortcut to="/admin/users" icon={Users} title="Uživatelé a role" description="Zobrazit registrované uživatele a spravovat jejich role." action="Otevřít správu" />
          <Shortcut to="/admin/categories" icon={Tag} title="Správa kategorií" description="Načítat, přidávat a odstraňovat kategorie uložené v databázi." action="Zobrazit stav" />
          <Shortcut to="/requests" icon={Wrench} title="Dostupné opravy" description="Prohlédnout požadavky dostupné k opravě." action="Zobrazit požadavky" />
          <Shortcut to="/my-repairs/calendar" icon={CalendarDays} title="Kalendář oprav" description="Otevřít kalendář; termíny zatím nejsou dostupné z backendu." action="Otevřít kalendář" />
        </div>

        <section className="admin-overview-note">
          <h2>Co zatím není v administraci dostupné</h2>
          <ul>
            <li>Souhrnné počty všech požadavků – backend neposkytuje administrátorský seznam všech požadavků.</li>
            <li>Plánování termínů – aktuální datový model neobsahuje datum ani čas domluvené opravy.</li>
            <li>Správa kategorií je dostupná; backend zatím neposkytuje samostatnou úpravu názvu či popisu kategorie.</li>
          </ul>
          <p>Proto zde nejsou zobrazena žádná odhadovaná čísla ani nefunkční ovládací prvky.</p>
        </section>
      </section>
    </main>
  );
}
