import { ApiError, newId } from './db.js';
import { request } from './session.js';
import { assertCourseAccess, enrolledStudentIds, userById } from './selectors.js';
import { studentStatus } from './status.js';
import { hasErrors, validateCourse } from './validators.js';

const ACCENTS = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

function courseView(db, course, user) {
  const assignments = db.assignments.filter((a) => a.courseId === course.id);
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

// Professors get the courses they teach, students the ones they are enrolled in.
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

// Lets a newly registered professor start teaching something.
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
      // Enrol every existing student so the new course has someone in it.
      db.users
        .filter((u) => u.role === 'student')
        .forEach((s) => db.enrollments.push({ courseId: course.id, studentId: s.id }));
      save();
      return courseView(db, course, user);
    },
    { role: 'professor' }
  );
}
