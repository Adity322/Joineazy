import { hashString } from './crypto.js';

// Simulated JWT: header.payload.signature (base64url). Same shape as a real
// token, so swapping in a backend later only changes where it comes from.
const SECRET = 'joineazy-mock-signing-secret';
export const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const toB64Url = (obj) =>
  btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromB64Url = (str) =>
  JSON.parse(atob(str.replace(/-/g, '+').replace(/_/g, '/')));

const sign = (head, body) => hashString(`${head}.${body}.${SECRET}`);

export function signToken(user, ttlMs = TOKEN_TTL_MS, now = Date.now()) {
  const head = toB64Url({ alg: 'MOCK256', typ: 'JWT' });
  const body = toB64Url({
    sub: user.id,
    role: user.role,
    iat: Math.floor(now / 1000),
    exp: Math.floor((now + ttlMs) / 1000),
  });
  return `${head}.${body}.${sign(head, body)}`;
}

// Returns the payload, or null if the token is malformed, tampered or expired.
export function verifyToken(token, now = Date.now()) {
  try {
    const [head, body, sig] = String(token).split('.');
    if (!head || !body || !sig || sign(head, body) !== sig) return null;
    const payload = fromB64Url(body);
    if (!payload.exp || payload.exp * 1000 <= now) return null;
    return payload;
  } catch {
    return null;
  }
}
