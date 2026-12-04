/**
 * Minimal event bus to decouple cross-module UI updates without circular imports.
 */

const listeners = new Map();

export function on(eventName, handler) {
  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }
  listeners.get(eventName).add(handler);
  return () => listeners.get(eventName)?.delete(handler);
}

export function emit(eventName, payload) {
  const handlers = listeners.get(eventName);
  if (!handlers) return;
  handlers.forEach((handler) => handler(payload));
}
