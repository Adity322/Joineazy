import { ApiError } from './db.js';

export const brief = (u) => (u ? { id: u.id, name: u.name, rollNo: u.rollNo || null } : null);
export const userById = (db, id) => db.users.find((u) => u.id === id) || null;

export const enrolledStudentIds = (db, courseId) =>
  db.enrollments.filter((e) => e.courseId === courseId).map((e) => e.studentId);

export const studentsOfCourse = (db, courseId) =>
  enrolledStudentIds(db, courseId).map((id) => userById(db, id)).filter(Boolean);

export const isEnrolled = (db, courseId, studentId) =>
  db.enrollments.some((e) => e.courseId === courseId && e.studentId === studentId);

export const groupOf = (db, courseId, studentId) =>
  db.groups.find((g) => g.courseId === courseId && g.memberIds.includes(studentId)) || null;

export function findCourse(db, courseId) {
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) throw new ApiError(404, 'Course not found.', { code: 'NOT_FOUND' });
  return course;
}

// Professors may only touch their own courses; students only ones they are in.
export function assertCourseAccess(db, user, courseId) {
  const course = findCourse(db, courseId);
  const allowed =
    user.role === 'professor'
      ? course.professorId === user.id
      : isEnrolled(db, courseId, user.id);
  if (!allowed) {
    throw new ApiError(403, 'You do not have access to this course.', { code: 'FORBIDDEN' });
  }
  return course;
}

export function findAssignment(db, assignmentId) {
  const a = db.assignments.find((x) => x.id === assignmentId);
  if (!a) throw new ApiError(404, 'Assignment not found.', { code: 'NOT_FOUND' });
  return a;
}

export const groupView = (db, group, viewerId = null) => ({
  id: group.id,
  courseId: group.courseId,
  name: group.name,
  leader: brief(userById(db, group.leaderId)),
  members: group.memberIds.map((id) => ({
    ...brief(userById(db, id)),
    isLeader: id === group.leaderId,
  })),
  memberCount: group.memberIds.length,
  createdAt: group.createdAt,
  isMine: viewerId ? group.memberIds.includes(viewerId) : false,
});
