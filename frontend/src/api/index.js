// Single entry point for the UI: import { api } from '../api'.
// Everything here is async and throws ApiError, like a real HTTP client would,
// so replacing this folder with fetch() calls later will not touch components.
import * as auth from './auth.js';
import * as courses from './courses.js';
import * as groups from './groups.js';
import * as assignments from './assignments.js';

export const api = { auth, courses, groups, assignments };

export { ApiError, setLatency, resetDb } from './db.js';
export { getCurrentSession } from './session.js';
export { DEMO_PASSWORD } from './seed.js';
export * from './validators.js';
