export const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5001').replace(/\/$/, '');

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
  'No repair requests available.',
]);

/**
 * Converts the current backend response into a predictable array.
 * The BE returns either an array of rows or a message object when there are no rows.
 */
export function normalizeRepairRequestsResponse(data) {
  // Backend v některých verzích vrací primární klíč jako `idRequest`,
  // zatímco komponenty používají jednotné `id` pro odkazy a akce.
  if (Array.isArray(data)) {
    return data.map((request) => ({
      ...request,
      id: request.id ?? request.idRequest,
    }));
  }
  if (data && typeof data === 'object' && EMPTY_MESSAGES.has(data.message)) return [];
  return null;
}

/** Fetches the authenticated user's repair requests using the existing BE contract. */
export async function fetchRepairRequests({ token, typeOfRequests, signal }) {
  if (!token) throw new Error('Pro načtení požadavků je nutné přihlášení.');
  if (!['myRequests', 'assignedToMe', 'public'].includes(typeOfRequests)) {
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
    throw new Error('Nepodařilo se spojit se serverem. Zkontrolujte připojení k internetu a zkuste to znovu.');
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (response.status === 403) {
    throw new Error(typeOfRequests === 'assignedToMe'
      ? 'Přehled oprav není pro tento účet dostupný.'
      : 'Přehled požadavků není pro tento účet dostupný.');
  }
  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'Operaci se nepodařilo dokončit. Zkuste to prosím znovu.');
  }

  const requests = normalizeRepairRequestsResponse(data);
  if (requests === null) {
    throw new Error('Přehled požadavků se nepodařilo načíst. Zkuste to prosím znovu.');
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
    throw new Error('Nepodařilo se spojit se serverem. Zkontrolujte připojení k internetu a zkuste to znovu.');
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
    throw new Error('Fotografii se nepodařilo nahrát. Zkontrolujte připojení k internetu a zkuste to znovu.');
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (response.status === 403) throw new Error('K nahrání fotografie nemáte oprávnění.');
  if (!response.ok || !data?.url) {
    throw new Error(data?.message || data?.error || `Fotografii se nepodařilo nahrát (${response.status}).`);
  }
  return resolveRepairRequestPictureUrl(data.url);
}


/** Loads public repair requests (authenticated endpoint, typeOfRequests=public). */
export async function fetchPublicRepairRequests({ token, signal }) {
  if (!token) throw new Error('Pro zobrazení dostupných oprav se musíte přihlásit.');
  const data = await postAuthenticated('/repairRequests/getRequests', token, { typeOfRequests: 'public' }, signal);
  if (Array.isArray(data)) return data;
  if (data?.message === 'No repair requests available.') return [];
  throw new Error('Dostupné opravy se nepodařilo načíst. Zkuste to prosím znovu.');
}


/** Deletes a repair request owned by the current user, or any request for an admin. */
export async function deleteRepairRequest({ token, idRequest }) {
  if (!idRequest) throw new Error('Chybí identifikátor požadavku.');
  return postAuthenticated('/repairRequests/deleteRequest', token, {
    idRequest: String(idRequest),
  });
}

/** Updates a request using the backend's public/planned/closed status contract. */
export async function updateRepairRequest({ token, idRequest, requestStatus, repairStatusDescription = '-' }) {
  return postAuthenticated('/repairRequests/updateRequest', token, {
    idRequest: String(idRequest), requestStatus, repairStatusDescription,
  });
}

async function postAuthenticated(path, token, body, signal) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new Error('Nepodařilo se spojit se serverem. Zkontrolujte připojení k internetu a zkuste to znovu.');
  }
  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (!response.ok) throw new Error(data?.message || data?.error || 'Operaci se nepodařilo dokončit. Zkuste to prosím znovu.');
  return data;
}

export async function fetchCategories({ token, signal }) {
  const data = await postAuthenticated('/category/getCategories', token, {}, signal);
  if (!Array.isArray(data)) throw new Error('Kategorie se nepodařilo načíst. Zkuste to prosím znovu.');
  return data;
}

export async function createCategory({ token, category, description }) {
  return postAuthenticated('/category/createCategory', token, { category, description });
}

export async function deleteCategory({ token, idCategory }) {
  return postAuthenticated('/category/deleteCategory', token, { idCategory: String(idCategory) });
}

export async function createVolunteerProfile({ token, category, description }) {
  return postAuthenticated('/volunteerProfiles/createProfile', token, { category, description });
}


export async function fetchVolunteerProfiles({ token, signal }) {
  const data = await postAuthenticated('/volunteerProfiles/getProfiles', token, {}, signal);
  if (!Array.isArray(data)) throw new Error('Žádosti dobrovolníků se nepodařilo načíst. Zkuste to prosím znovu.');
  return data;
}

export async function decideVolunteerProfile({ token, idUser, decision }) {
  return postAuthenticated('/volunteerProfiles/confirmProfile', token, { idUser: String(idUser), decision });
}
/** Loads one request from the existing list endpoints. The current backend has no getRequestById route. */
export async function fetchRepairRequestById({ token, idRequest, role, signal }) {
  const types = ['public', 'myRequests'];
  if (['volunteer', 'admin'].includes(String(role || '').toLowerCase())) types.push('assignedToMe');
  const results = await Promise.allSettled(types.map((typeOfRequests) =>
    fetchRepairRequests({ token, typeOfRequests, signal }),
  ));
  if (results.every((result) => result.status === 'rejected')) {
    const firstError = results.find((result) => result.status === 'rejected')?.reason;
    throw firstError || new Error('Detail požadavku se nepodařilo načíst.');
  }
  const requests = results.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
  const request = requests.find((item) => String(item.id ?? item.idRequest) === String(idRequest));
  if (!request) throw new Error('Požadavek nebyl nalezen nebo k němu nemáte přístup.');
  return request;
}

/** Reads the current volunteer's calendar through the existing backend route. */
export async function fetchCalendarData({ token, signal }) {
  const data = await postAuthenticated('/calendar/getCalendarData', token, {}, signal);
  if (!Array.isArray(data)) throw new Error('Kalendář se nepodařilo načíst. Zkuste to prosím znovu.');
  return data;
}

export async function planCalendarEvent({ token, idRequest, startDate, finishDate }) {
  return postAuthenticated('/calendar/planCalendar', token, {
    idRequest: String(idRequest), startDate, finishDate,
  });
}

export async function removeCalendarEvent({ token, idRequest }) {
  return postAuthenticated('/calendar/removeFromCalendar', token, { idRequest: String(idRequest) });
}

export async function fetchUsers({ token, signal }) {
  const data = await postAuthenticated('/userSettings/getUsers', token, {}, signal);
  if (!Array.isArray(data)) throw new Error('Seznam uživatelů se nepodařilo načíst. Zkuste to prosím znovu.');
  return data;
}

export async function updateUserRole({ token, userId, role }) {
  return postAuthenticated('/userSettings/updateRole', token, { userId: String(userId), role });
}



/** Updates the current user's display name. The backend returns a refreshed session. */
export async function updateUserName({ token, newName }) {
  return postAuthenticated('/userSettings/updateName', token, { newName: newName.trim() });
}

/** Updates the current user's password. */
export async function updateUserPassword({ token, newPassword, newPasswordRetype }) {
  return postAuthenticated('/userSettings/updatePassword', token, { newPassword, newPasswordRetype });
}

/** Uploads the current user's profile picture. */
export async function updateUserPicture({ token, file }) {
  if (!token) throw new Error('Pro změnu profilové fotografie se musíte přihlásit.');
  if (!file) throw new Error('Vyberte fotografii.');
  const formData = new FormData();
  formData.append('profilePicture', file);
  let response;
  try {
    response = await fetch(`${API_URL}/userSettings/updatePicture`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
  } catch {
    throw new Error('Nepodařilo se spojit se serverem.');
  }
  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  if (!response.ok) throw new Error(data?.message || data?.error || `Fotografii se nepodařilo uložit (${response.status}).`);
  return data;
}

/** Deletes the current user's account. */
export async function deleteUserAccount({ token }) {
  return postAuthenticated('/userSettings/deleteAccount', token, {});
}

/** Updates the current volunteer's own profile. */
export async function updateVolunteerProfile({ token, category, description }) {
  return postAuthenticated('/volunteerProfiles/updateProfile', token, { category, description });
}

/** Deletes the current volunteer's own profile. */
export async function deleteVolunteerProfile({ token }) {
  return postAuthenticated('/volunteerProfiles/deleteProfile', token, {});
}


/** Loads the current user's basic profile to validate the stored JWT session. */
export async function fetchCurrentProfile({ token, signal }) {
  if (!token) throw new Error('Pro ověření přihlášení chybí token.');
  let response;
  try {
    response = await fetch(`${API_URL}/profile`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new Error('Nepodařilo se ověřit přihlášení.');
  }
  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error('Přihlášení vypršelo.');
  if (!response.ok) throw new Error(data?.message || `Ověření přihlášení selhalo (${response.status}).`);
  const profile = Array.isArray(data?.testData2) ? data.testData2[0] : null;
  if (!profile?.id) throw new Error('Údaje o účtu se nepodařilo načíst. Zkuste to prosím znovu.');
  return profile;
}

/** Loads audit records for the selected inclusive date/time range. */
export async function fetchAuditLog({ token, startDate, endDate, signal }) {
  const data = await postAuthenticated('/log/getLog', token, { startDate, endDate }, signal);
  if (!Array.isArray(data)) throw new Error('Auditní záznamy se nepodařilo načíst. Zkuste to prosím znovu.');
  return data;
}

/** Deletes audit records in the selected date/time range (admin only on the backend). */
export async function deleteAuditLog({ token, startDate, endDate }) {
  return postAuthenticated('/log/deleteLog', token, { startDate, endDate });
}
