import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  ChevronLeft,
  CircleHelp,
  ImagePlus,
  Mail,
  Phone,
  Plus,
  Wrench,
  X,
} from 'lucide-react';

const CATEGORIES = ['Elektronika', 'Jízdní kola', 'Nábytek', 'Ostatní'];
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

export default function CreateRequestPage() {
  const [form, setForm] = useState({
    name: '',
    category: 'Elektronika',
    description: '',
    email: '',
    phone: '',
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    if (!photo) {
      setPhotoPreview('');
      return undefined;
    }
    const previewUrl = URL.createObjectURL(photo);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photo]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitMessage('');
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    setPhotoError('');
    setSubmitMessage('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Vybraný soubor není obrázek. Zvolte prosím JPG, PNG nebo WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError('Fotografie může mít maximálně 5 MB.');
      event.target.value = '';
      return;
    }
    setPhoto(file);
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitMessage(
      'Formulář je vyplněný, ale požadavek zatím nelze uložit. Backend při vytvoření vyžaduje ID konkrétního dobrovolníka a odkaz na nahranou fotografii. Aplikace zatím nemá dostupný seznam dobrovolníků pro tento výběr ani endpoint pro nahrání fotografie. Po doplnění těchto částí bude možné formulář napojit na POST /repairRequests/createRequest.',
    );
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  return (
    <main className="page-area create-page">
      <Link className="backlink" to="/my-requests">
        <ChevronLeft size={16} /> Zpět na moje požadavky
      </Link>

      <div className="page-title create-page-title">
        <div>
          <h1>Vytvořit nový požadavek</h1>
          <p>Popište, co potřebujete opravit, a najděte dobrovolníka, který vám pomůže.</p>
        </div>
      </div>

      <form className="panel create-form-panel" onSubmit={handleSubmit}>
        <div className="upload-section">
          <b>
            Fotografie předmětu <span className="muted">(nepovinné)</span>
          </b>
          <div className="upload-row">
            {photoPreview && (
              <div className="photo-preview">
                <img src={photoPreview} alt="Náhled fotografie předmětu" />
                <button type="button" onClick={removePhoto} aria-label="Odebrat fotografii">
                  <X />
                </button>
              </div>
            )}
            <label className="upload-tile">
              <ImagePlus />
              <b>{photo ? 'Změnit fotografii' : 'Přidat fotografii'}</b>
              <small>JPG, PNG nebo WebP · max. 5 MB</small>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                aria-label="Vybrat fotografii předmětu"
              />
            </label>
          </div>
          {photo && (
            <span className="file-selected">
              <Camera size={15} /> {photo.name}
            </span>
          )}
          {photoError && <p className="create-form-error" role="alert">{photoError}</p>}
        </div>

        <label className="field">
          Název požadavku <em>*</em>
          <input
            name="name"
            value={form.name}
            onChange={updateField}
            required
            minLength={4}
            maxLength={100}
            placeholder="Např. Nefunkční rádio"
          />
        </label>

        <label className="field">
          Kategorie opravy <em>*</em>
          <select name="category" value={form.category} onChange={updateField} required>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="field">
          Popis problému <em>*</em>
          <textarea
            name="description"
            value={form.description}
            onChange={updateField}
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            placeholder="Popište, jak se závada projevuje a co jste již vyzkoušeli."
          />
        </label>
        <p className="field-hint">
          <CircleHelp size={15} /> Uveďte například značku, model nebo projevy závady, pokud je znáte.
        </p>

        <div className="form-separator" />
        <h2>Kontaktní údaje</h2>
        <p className="muted">Vyplňte alespoň jeden kontakt. Zobrazí se pouze dobrovolníkovi, kterého schválíte.</p>
        <div className="two-col">
          <label className="field">
            <span><Mail size={15} /> E-mail {!form.phone.trim() && <em>*</em>}</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              required={!form.phone.trim()}
              autoComplete="email"
              placeholder="vas@email.cz"
            />
          </label>
          <label className="field">
            <span><Phone size={15} /> Telefon {!form.email.trim() && <em>*</em>}</span>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={updateField}
              required={!form.email.trim()}
              autoComplete="tel"
              placeholder="+420 777 123 456"
            />
          </label>
        </div>

        <div className="form-privacy">
          <Wrench size={18} />
          <p>Vaše kontaktní údaje nebudou veřejně zobrazeny. Dobrovolník je uvidí až poté, co potvrdíte jeho zájem o opravu.</p>
        </div>

        {submitMessage && (
          <div className="create-submit-notice" role="alert">
            <AlertCircle size={20} />
            <p>{submitMessage}</p>
          </div>
        )}

        <div className="form-actions">
          <span className="create-required-note"><em>*</em> Povinné údaje</span>
          <div>
            <Link className="button button-secondary" to="/my-requests">Zrušit</Link>
            <button className="button button-primary" type="submit">
              <Plus size={17} /> Vytvořit požadavek
            </button>
          </div>
        </div>
        <p className="prototype-note">
          Formulář zatím požadavek neukládá. Backendový endpoint existuje, ale jeho aktuální kontrakt vyžaduje předem zvolené ID dobrovolníka a odkaz na nahraný obrázek; potřebné výběrové a upload API zatím nejsou k dispozici.
        </p>
      </form>
    </main>
  );
}
