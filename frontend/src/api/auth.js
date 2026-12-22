import { ApiError, delay, newId, readDb, writeDb } from './db.js';
import { hashPassword } from './crypto.js';
import { clearSession, getCurrentSession, publicUser, saveSession } from './session.js';
import { signToken } from './token.js';
import { hasErrors, validateLogin, validateRegister } from './validators.js';

export { getCurrentSession };

export async function register(input) {
  await delay();
  const errors = validateRegister(input);
  if (hasErrors(errors)) {
    throw new ApiError(422, 'Please fix the highlighted fields.', { fields: errors, code: 'VALIDATION' });
  }
  const db = readDb();
  const email = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    throw new ApiError(409, 'An account with this email already exists.', {
      fields: { email: 'This email is already registered. Try logging in.' },
      code: 'EMAIL_TAKEN',
    });
  }
  const user = {
    id: newId(input.role === 'student' ? 'stu' : 'prof'),
    name: input.name.trim(),
    email,
    role: input.role,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  // Demo semester setup: new students are enrolled in every course so their
  // dashboard is populated straight away.
  if (user.role === 'student') {
    db.courses.forEach((c) => db.enrollments.push({ courseId: c.id, studentId: user.id }));
  }
  writeDb(db);
  const token = signToken(user);
  saveSession(token);
  return { user: publicUser(user), token };
}

export async function login(input) {
  await delay();
  const errors = validateLogin(input);
  if (hasErrors(errors)) {
    throw new ApiError(422, 'Please fix the highlighted fields.', { fields: errors, code: 'VALIDATION' });
  }
  const db = readDb();
  const email = input.email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  // Same message for unknown email and wrong password: no account enumeration.
  if (!user || user.passwordHash !== hashPassword(input.password)) {
    throw new ApiError(401, 'Incorrect email or password.', { code: 'INVALID_CREDENTIALS' });
  }
  const token = signToken(user);
  saveSession(token);
  return { user: publicUser(user), token };
}

export async function logout() {
  await delay();
  clearSession();
}
