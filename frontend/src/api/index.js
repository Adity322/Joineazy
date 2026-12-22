import * as auth from './auth.js';
import * as courses from './courses.js';
import * as groups from './groups.js';
import * as assignments from './assignments.js';

export const api = { auth, courses, groups, assignments };

export { ApiError, setLatency, resetDb } from './db.js';
export { getCurrentSession } from './session.js';
export { DEMO_PASSWORD } from './seed.js';
export * from './validators.js';
