/**
 * Active session persistence helpers backed by sessionStorage.
 */

import { SESSION_KEY } from '../config/constants.js';

export function getActiveSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveActiveSession(sessionData) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
}

export function clearActiveSession() {
  sessionStorage.removeItem(SESSION_KEY);
}
