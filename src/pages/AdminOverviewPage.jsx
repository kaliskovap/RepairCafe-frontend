import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, ShieldCheck, Users, Wrench, ListChecks, Tag, HandHeart, ScrollText } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';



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
            <p>Vyberte oblast, kterou chcete spravovat.</p>
          </div>
        </div>

        <div className="admin-overview-shortcuts">
          <Shortcut to="/admin/requests" icon={ListChecks} title="Správa požadavků" description="Zobrazit a spravovat požadavky." action="Zobrazit stav" />
          <Shortcut to="/admin/volunteers" icon={HandHeart} title="Žádosti dobrovolníků" description="Schvalovat nebo zamítat žádosti o dobrovolnický profil." action="Otevřít žádosti" />
          <Shortcut to="/admin/users" icon={Users} title="Uživatelé a role" description="Zobrazit registrované uživatele a spravovat jejich role." action="Otevřít správu" />
          <Shortcut to="/admin/categories" icon={Tag} title="Správa kategorií" description="Načítat, přidávat a odstraňovat kategorie uložené v databázi." action="Zobrazit stav" />
          <Shortcut to="/requests" icon={Wrench} title="Dostupné opravy" description="Prohlédnout požadavky dostupné k opravě." action="Zobrazit požadavky" />
          <Shortcut to="/my-repairs/calendar" icon={CalendarDays} title="Kalendář oprav" description="Přehled naplánovaných oprav." action="Otevřít kalendář" />
          <Shortcut to="/admin/audit-log" icon={ScrollText} title="Auditní log" description="Zobrazit a spravovat systémové záznamy." action="Otevřít log" />
        </div>


      </section>
    </main>
  );
}
