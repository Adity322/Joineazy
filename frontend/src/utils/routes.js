export const homePathFor = (role) => (role === 'professor' ? '/professor' : '/student');

// Where to send someone after login: the page they originally asked for, but
// only if it belongs to their own role area; otherwise their dashboard.
export function landingPath(role, from) {
  const home = homePathFor(role);
  if (from && (from === home || from.startsWith(`${home}/`) || from.startsWith(`${home}?`))) {
    return from;
  }
  return home;
}
