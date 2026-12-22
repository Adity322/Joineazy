import { ApiError, newId } from './db.js';
import { request } from './session.js';
import { assertCourseAccess, enrolledStudentIds, userById } from './selectors.js';
import { isAssigned, studentStatus } from './status.js';
import { hasErrors, validateCourse } from './validators.js';

const ACCENTS = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

function courseView(db, course, user) {
  const assignments = db.assignments.filter((a) => a.courseId === course.id && (user.role !== 'student' || isAssigned(a, user.id)));
  const professor = userById(db, course.professorId);
  const view = {
    id: course.id,
    code: course.code,
    name: course.name,
    description: course.description,
    accent: course.accent,
    professor: professor ? { id: professor.id, name: professor.name } : null,
    assignmentCount: assignments.length,
    studentCount: enrolledStudentIds(db, course.id).length,
  };
  if (user.role === 'student') {
    const states = assignments.map((a) => studentStatus(db, a, user).state);
    view.completedCount = states.filter((s) => s === 'acknowledged').length;
    view.overdueCount = states.filter((s) => s === 'overdue').length;
    view.pendingCount = assignments.length - view.completedCount;
  }
  return view;
}
export function listMyCourses() {
  return request(({ db, user }) => {
    const mine = db.courses.filter((c) =>
      user.role === 'professor'
        ? c.professorId === user.id
        : enrolledStudentIds(db, c.id).includes(user.id)
    );
    return mine.map((c) => courseView(db, c, user));
  });
}

export function getCourse(courseId) {
  return request(({ db, user }) => {
    const course = assertCourseAccess(db, user, courseId);
    return courseView(db, course, user);
  });
}
export function listStudents(courseId) {
  return request(({ db, user }) => {
    assertCourseAccess(db, user, courseId);
    const ids = enrolledStudentIds(db, courseId);
    return db.users.filter((u) => ids.includes(u.id)).map((u) => ({ id: u.id, name: u.name }));
  }, { role: 'professor' });
}
export function createCourse(input) {
  return request(
    ({ db, user, save }) => {
      const errors = validateCourse(input);
      if (hasErrors(errors)) {
        throw new ApiError(422, 'Please fix the highlighted fields.', { fields: errors, code: 'VALIDATION' });
      }
      const code = input.code.trim().toUpperCase();
      if (db.courses.some((c) => c.code === code)) {
        throw new ApiError(409, 'A course with this code already exists.', {
          fields: { code: 'This course code is already in use.' },
          code: 'COURSE_EXISTS',
        });
      }
      const course = {
        id: newId('crs'),
        code,
        name: input.name.trim(),
        description: (input.description || '').trim(),
        professorId: user.id,
        accent: ACCENTS[db.courses.length % ACCENTS.length],
      };
      db.courses.push(course);
      save();
      return courseView(db, course, user);
    },
    { role: 'professor' }
  );
}

export function joinCourse(code) {
  return request(
    ({ db, user, save }) => {
      const wanted = String(code || '').trim().toUpperCase();
      if (!wanted) throw new ApiError(422, 'Enter a course code.', { code: 'VALIDATION' });
      const course = db.courses.find((c) => c.code === wanted);
      if (!course) throw new ApiError(404, 'No course has that code. Check it with your professor.', { code: 'NOT_FOUND' });
      if (enrolledStudentIds(db, course.id).includes(user.id)) {
        throw new ApiError(409, 'You are already in this course.', { code: 'ALREADY_ENROLLED' });
      }
      db.enrollments.push({ courseId: course.id, studentId: user.id });
      save();
      return courseView(db, course, user);
    },
    { role: 'student' }
  );
}

export function deleteCourse(courseId) {
  return request(
    ({ db, user, save }) => {
      assertCourseAccess(db, user, courseId);
      const ids = new Set(db.assignments.filter((a) => a.courseId === courseId).map((a) => a.id));
      db.courses = db.courses.filter((c) => c.id !== courseId);
      db.enrollments = db.enrollments.filter((e) => e.courseId !== courseId);
      db.groups = db.groups.filter((g) => g.courseId !== courseId);
      db.assignments = db.assignments.filter((a) => !ids.has(a.id));
      db.acknowledgements = db.acknowledgements.filter((a) => !ids.has(a.assignmentId));
      save();
      return { deleted: true };
    },
    { role: 'professor' }
  );
}
