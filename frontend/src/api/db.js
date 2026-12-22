import { buildSeed } from './seed.js';

export const DB_KEY = 'joineazy_r2_db_v1';
export const SESSION_KEY = 'joineazy_r2_session_v1';
const DB_VERSION = 1;

// localStorage in the browser, an in-memory Map anywhere else (tests, SSR).
const memory = new Map();
export const storage = {
  get(key) {
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch { /* fall through to memory */ }
    return memory.has(key) ? memory.get(key) : null;
  },
  set(key, value) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
        return;
      }
    } catch { /* fall through to memory */ }
    memory.set(key, value);
  },
  remove(key) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch { /* ignore */ }
    memory.delete(key);
  },
};

export class ApiError extends Error {
  constructor(status, message, { fields = {}, code = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
    this.code = code;
  }
}

let latency = { min: 220, max: 480 };
export function setLatency(min, max = min) {
  latency = { min, max };
}
export const delay = () =>
  new Promise((resolve) => {
    const ms = latency.min + Math.random() * (latency.max - latency.min);
    setTimeout(resolve, ms);
  });

export function writeDb(db) {
  storage.set(DB_KEY, JSON.stringify(db));
}

export function readDb() {
  const raw = storage.get(DB_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.version === DB_VERSION) return parsed;
    } catch { /* corrupted: reseed below */ }
  }
  const seeded = { version: DB_VERSION, ...buildSeed() };
  writeDb(seeded);
  return seeded;
}

export function resetDb() {
  storage.remove(DB_KEY);
  storage.remove(SESSION_KEY);
}

export const newId = (prefix) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
