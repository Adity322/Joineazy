import { ApiError, newId } from './db.js';
import { request } from './session.js';
import { assertCourseAccess, findAssignment, groupOf, isEnrolled } from './selectors.js';
import { assignmentView, isAssigned, studentStatus, trackingFor } from './status.js';
import { hasErrors, validateAssignment } from './validators.js';

const fail422 = (errors) =>
  new ApiError(422, 'Please fix the highlighted fields.', { fields: errors, code: 'VALIDATION' });

const clean = (data) => ({
  title: data.title.trim(),
  description: data.description.trim(),
  deadline: new Date(data.deadline).toISOString(), 
  oneDriveLink: data.oneDriveLink.trim(),
  submissionType: data.submissionType,
  // null = everyone enrolled; only individual work can target specific students
  assignedTo: data.submissionType === 'individual' && data.assignedTo?.length ? [...data.assignedTo] : null,
});

function assertOwner(db, user, assignment) {
  const course = db.courses.find((c) => c.id === assignment.courseId);
  if (!course || course.professorId !== user.id) {
    throw new ApiError(403, 'You can only manage assignments in your own courses.', { code: 'FORBIDDEN' });
  }
}

export function listAssignments(courseId) {
  return request(({ db, user }) => {
    assertCourseAccess(db, user, courseId);
    return db.assignments
      .filter((a) => a.courseId === courseId && (user.role !== 'student' || isAssigned(a, user.id)))
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .map((a) => assignmentView(db, a, user));
  });
}

export function getAssignment(assignmentId) {
  return request(({ db, user }) => {
    const a = findAssignment(db, assignmentId);
    assertCourseAccess(db, user, a.courseId);
    return assignmentView(db, a, user);
  });
}

export function createAssignment(courseId, data) {
  return request(
    ({ db, user, save }) => {
      assertCourseAccess(db, user, courseId);
      const errors = validateAssignment(data);
      if (hasErrors(errors)) throw fail422(errors);
      const now = new Date().toISOString();
      const assignment = {
        id: newId('asg'),
        courseId,
        ...clean(data),
        createdBy: user.id,
        createdAt: now,
        updatedAt: now,
      };
      db.assignments.push(assignment);
      save();
      return assignmentView(db, assignment, user);
    },
    { role: 'professor' }
  );
}

export function updateAssignment(assignmentId, data) {
  return request(
    ({ db, user, save }) => {
      const assignment = findAssignment(db, assignmentId);
      assertOwner(db, user, assignment);
      const merged = { ...assignment, ...data };
      const errors = validateAssignment(merged);
      if (hasErrors(errors)) throw fail422(errors);
      const next = clean(merged);
      const hasAcks = db.acknowledgements.some((a) => a.assignmentId === assignmentId);
      if (hasAcks && next.submissionType !== assignment.submissionType) {
        throw new ApiError(409, 'Submission type cannot be changed once students have submitted.', {
          fields: { submissionType: 'Locked because submissions already exist.' },
          code: 'TYPE_LOCKED',
        });
      }
      Object.assign(assignment, next, { updatedAt: new Date().toISOString() });
      save();
      return assignmentView(db, assignment, user);
    },
    { role: 'professor' }
  );
}

export function deleteAssignment(assignmentId) {
  return request(
    ({ db, user, save }) => {
      const assignment = findAssignment(db, assignmentId);
      assertOwner(db, user, assignment);
      db.assignments = db.assignments.filter((a) => a.id !== assignmentId);
      db.acknowledgements = db.acknowledgements.filter((a) => a.assignmentId !== assignmentId);
      save();
      return { deleted: true };
    },
    { role: 'professor' }
  );
}
// One cross-course snapshot for the matrix, deadlines and activity pages.
export function overview() {
  return request(({ db, user }) => {
    const courses = db.courses.filter((c) => (user.role === 'professor' ? c.professorId === user.id : isEnrolled(db, c.id, user.id)));
    return courses.map((c) => {
      const students = db.users.filter((u) => u.role === 'student' && isEnrolled(db, c.id, u.id) && (user.role === 'professor' || u.id === user.id));
      const assignments = db.assignments
        .filter((a) => a.courseId === c.id && students.some((s) => isAssigned(a, s.id)))
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
      const rows = students.map((s) => ({
        id: s.id,
        name: s.name,
        cells: assignments.map((a) => (isAssigned(a, s.id) ? studentStatus(db, a, s) : null)),
      }));
      return { id: c.id, code: c.code, name: c.name, assignments, rows };
    });
  });
}

export function getTracking(assignmentId) {
  return request(
    ({ db, user }) => {
      const assignment = findAssignment(db, assignmentId);
      assertOwner(db, user, assignment);
      return trackingFor(db, assignment);
    },
    { role: 'professor' }
  );
}
export function acknowledgeAssignment(assignmentId, note = '') {
  return request(
    ({ db, user, save }) => {
      const assignment = findAssignment(db, assignmentId);
      if (!isEnrolled(db, assignment.courseId, user.id)) {
        throw new ApiError(403, 'You are not enrolled in this course.', { code: 'FORBIDDEN' });
      }
      if (!isAssigned(assignment, user.id)) {
        throw new ApiError(403, 'This assignment is not assigned to you.', { code: 'FORBIDDEN' });
      }
      const now = new Date();
      const record = {
        id: newId('ack'),
        assignmentId,
        studentId: null,
        groupId: null,
        byUserId: user.id,
        note: String(note).trim().slice(0, 300),
        at: now.toISOString(),
        late: now.getTime() > new Date(assignment.deadline).getTime(),
      };

      if (assignment.submissionType === 'individual') {
        if (db.acknowledgements.some((a) => a.assignmentId === assignmentId && a.studentId === user.id)) {
          throw new ApiError(409, 'You have already acknowledged this assignment.', { code: 'ALREADY_ACKNOWLEDGED' });
        }
        record.studentId = user.id;
      } else {
        const group = groupOf(db, assignment.courseId, user.id);
        if (!group) {
          throw new ApiError(400, 'You are not part of any group. Create or join one to submit this assignment.', { code: 'NO_GROUP' });
        }
        if (group.leaderId !== user.id) {
          throw new ApiError(403, 'Only the group leader can acknowledge a group submission.', { code: 'NOT_LEADER' });
        }
        if (db.acknowledgements.some((a) => a.assignmentId === assignmentId && a.groupId === group.id)) {
          throw new ApiError(409, 'Your group has already acknowledged this assignment.', { code: 'ALREADY_ACKNOWLEDGED' });
        }
        record.groupId = group.id;
      }

      db.acknowledgements.push(record);
      save();
      return assignmentView(db, assignment, user);
    },
    { role: 'student' }
  );
}
