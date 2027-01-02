import { state } from '../state/state.js';
import { GESTOR_IDS_EMAIL } from '../config/constants.js';

export function isGestorIds() {
  return (state.user?.email || '').toLowerCase() === GESTOR_IDS_EMAIL;
}

export function isAdmin() {
  if (!state.user) return false;
  if (!state.adminEmails || state.adminEmails.length === 0) return true;
  const email = (state.user.email || '').toLowerCase();
  return state.adminEmails.includes(email);
}

export function isMonthLocked(dateStr) {
  if (!dateStr || dateStr.length < 7) return false;
  const ym = dateStr.slice(0, 7);
  return Array.isArray(state.lockedMonths) && state.lockedMonths.includes(ym);
}
