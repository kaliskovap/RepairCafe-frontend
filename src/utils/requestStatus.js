/** Canonical requestStatus values returned by the current API. */
export const REQUEST_STATUS = Object.freeze({
  PUBLIC: 'public',
  PLANNED: 'planned',
  CLOSED: 'closed',
});

export function normalizeRequestStatus(value) {
  const status = String(value ?? '').trim().toLowerCase();
  // Legacy aliases are kept only for compatibility with older stored/demo records.
  if (status === 'open') return REQUEST_STATUS.PUBLIC;
  if (status === 'completed' || status === 'cancelled' || status === 'canceled') {
    return REQUEST_STATUS.CLOSED;
  }
  return status;
}

export function getRequestStatusInfo(value) {
  const status = normalizeRequestStatus(value);
  if (status === REQUEST_STATUS.PUBLIC) return { label: 'Otevřeno', className: 'open' };
  if (status === REQUEST_STATUS.PLANNED) return { label: 'Naplánováno', className: 'planned' };
  if (status === REQUEST_STATUS.CLOSED) return { label: 'Uzavřeno', className: 'completed' };
  return { label: value || 'Stav není uveden', className: '' };
}
