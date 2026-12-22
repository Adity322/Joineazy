// Pure validators shared by the API (authoritative) and the forms (instant
// feedback). Each returns { field: message }; an empty object means valid.
export const ROLES = ['student', 'professor'];
export const SUBMISSION_TYPES = ['individual', 'group'];
export const MAX_GROUP_SIZE = 5;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const hasErrors = (errors) => Object.keys(errors).length > 0;

function emailError(email) {
  if (!email || !email.trim()) return 'Email is required.';
  if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address.';
  return null;
}

export function validateLogin({ email, password } = {}) {
  const errors = {};
  const e = emailError(email);
  if (e) errors.email = e;
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword, role } = {}) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Enter your full name (at least 2 characters).';
  const e = emailError(email);
  if (e) errors.email = e;
  if (!password) errors.password = 'Password is required.';
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must include at least one letter and one number.';
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!ROLES.includes(role)) errors.role = 'Choose whether you are a student or a professor.';
  return errors;
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateAssignment(data = {}) {
  const errors = {};
  const title = (data.title || '').trim();
  const description = (data.description || '').trim();
  if (title.length < 3) errors.title = 'Title must be at least 3 characters.';
  else if (title.length > 120) errors.title = 'Title must be 120 characters or fewer.';
  if (description.length < 10) errors.description = 'Description must be at least 10 characters.';
  else if (description.length > 2000) errors.description = 'Description must be 2000 characters or fewer.';
  if (!data.deadline || Number.isNaN(new Date(data.deadline).getTime())) {
    errors.deadline = 'Pick a valid deadline date and time.';
  }
  if (!data.oneDriveLink || !data.oneDriveLink.trim()) {
    errors.oneDriveLink = 'OneDrive link is required.';
  } else if (!isHttpsUrl(data.oneDriveLink.trim())) {
    errors.oneDriveLink = 'Enter a valid https:// link (for example a OneDrive share link).';
  }
  if (!SUBMISSION_TYPES.includes(data.submissionType)) {
    errors.submissionType = 'Choose Individual or Group submission.';
  }
  return errors;
}

export function validateGroupName(name) {
  const errors = {};
  const trimmed = (name || '').trim();
  if (trimmed.length < 2) errors.name = 'Group name must be at least 2 characters.';
  else if (trimmed.length > 40) errors.name = 'Group name must be 40 characters or fewer.';
  return errors;
}

export function validateCourse({ code, name, description } = {}) {
  const errors = {};
  if (!code || code.trim().length < 3) errors.code = 'Course code must be at least 3 characters.';
  if (!name || name.trim().length < 3) errors.name = 'Course name must be at least 3 characters.';
  if (description && description.length > 300) errors.description = 'Keep the description under 300 characters.';
  return errors;
}
