const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

/** Resolves backend-relative upload paths against the API host, not the Vite frontend host. */
export function resolveRepairRequestPictureUrl(picture) {
  if (!picture || typeof picture !== 'string') return '';
  if (/^(https?:)?\/\//i.test(picture) || picture.startsWith('data:') || picture.startsWith('blob:')) return picture;
  try {
    return new URL(picture, `${API_URL}/`).toString();
  } catch {
    return picture;
  }
}

const EMPTY_MESSAGES = new Set([
  'You have no repair requests',
  'You have no assigned repair requests',
]);

/**
 * Converts the current backend response into a predictable array.
 * The BE returns either an array of rows or a message object when there are no rows.
 */
export function normalizeRepairRequestsResponse(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && EMPTY_MESSAGES.has(data.message)) return [];
  return null;
}

/** Fetches the authenticated user's repair requests using the existing BE contract. */
export async function fetchRepairRequests({ token, typeOfRequests, signal }) {
  if (!token) throw new Error('Pro načtení požadavků je nutné přihlášení.');
  if (!['myRequests', 'assignedToMe'].includes(typeOfRequests)) {
    throw new Error('Neplatný typ požadavků.');
  }

  let response;
  try {
    response = await fetch(`${API_URL}/repairRequests/getRequests`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ typeOfRequests }),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new Error('Nepodařilo se spojit se serverem. Zkontrolujte připojení a dostupnost backendu.');
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (response.status === 403) {
    throw new Error(typeOfRequests === 'assignedToMe'
      ? 'Přehled oprav není pro tento účet dostupný.'
      : 'Přehled požadavků není pro tento účet dostupný.');
  }
  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Server vrátil chybu (${response.status}).`);
  }

  const requests = normalizeRepairRequestsResponse(data);
  if (requests === null) {
    throw new Error('Server vrátil neočekávaný formát přehledu požadavků.');
  }
  return requests;
}


/** Creates a repair request for the currently authenticated user. */
export async function createRepairRequest({ token, request }) {
  if (!token) throw new Error('Pro vytvoření požadavku se musíte přihlásit.');

  let response;
  try {
    response = await fetch(`${API_URL}/repairRequests/createRequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  } catch {
    throw new Error('Nepodařilo se spojit se serverem. Zkontrolujte připojení a dostupnost backendu.');
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (response.status === 403) throw new Error('K vytvoření požadavku nemáte oprávnění.');
  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Požadavek se nepodařilo uložit (${response.status}).`);
  }
  return data;
}

/** Uploads an optional repair-request photo using the backend's /upload endpoint. */
export async function uploadRepairRequestPicture({ token, file }) {
  if (!token) throw new Error('Pro nahrání fotografie se musíte přihlásit.');
  if (!file) return '';

  const formData = new FormData();
  formData.append('picture', file);

  let response;
  try {
    response = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  } catch {
    throw new Error('Fotografii se nepodařilo nahrát. Zkontrolujte připojení a dostupnost backendu.');
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (response.status === 403) throw new Error('K nahrání fotografie nemáte oprávnění.');
  if (!response.ok || !data?.url) {
    throw new Error(data?.message || data?.error || `Fotografii se nepodařilo nahrát (${response.status}).`);
  }
  return resolveRepairRequestPictureUrl(data.url);
}
