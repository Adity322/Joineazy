import { ApiError, SESSION_KEY, delay, readDb, storage, writeDb } from './db.js';
import { verifyToken } from './token.js';

export const publicUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...rest } = user; // eslint-disable-line no-unused-vars
  return rest;
};

export function saveSession(token) {
  storage.set(SESSION_KEY, JSON.stringify({ token }));
}

export function clearSession() {
  storage.remove(SESSION_KEY);
}

function readToken() {
  try {
    const raw = storage.get(SESSION_KEY);
    return raw ? JSON.parse(raw).token : null;
  } catch {
    return null;
  }
}

// Synchronous, so route guards can decide before the first render.
export function getCurrentSession() {
  const token = readToken();
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) {
    clearSession();
    return null;
  }
  const user = readDb().users.find((u) => u.id === payload.sub);
  if (!user) {
    clearSession();
    return null;
  }
  return { token, user: publicUser(user), expiresAt: payload.exp * 1000 };
}

function requireUser(db, role) {
  const token = readToken();
  if (!token) {
    throw new ApiError(401, 'Please log in to continue.', { code: 'UNAUTHENTICATED' });
  }
  const payload = verifyToken(token);
  const user = payload && db.users.find((u) => u.id === payload.sub);
  if (!user) {
    clearSession();
    throw new ApiError(401, 'Your session has expired. Please log in again.', { code: 'SESSION_EXPIRED' });
  }
  if (role && user.role !== role) {
    throw new ApiError(403, 'You do not have permission to do that.', { code: 'FORBIDDEN' });
  }
  return user;
}

// Every endpoint goes through here: simulated latency, auth check, then the
// handler runs against a fresh copy of the DB and persists via ctx.save().
export async function request(handler, { auth = true, role = null } = {}) {
  await delay();
  const db = readDb();
  const user = auth ? requireUser(db, role) : null;
  return handler({ db, user, save: () => writeDb(db) });
}
