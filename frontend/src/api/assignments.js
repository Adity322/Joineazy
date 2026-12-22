import { ApiError, newId } from './db.js';
import { request } from './session.js';
import { assertCourseAccess, findAssignment, groupOf, isEnrolled } from './selectors.js';
import { assignmentView, trackingFor } from './status.js';
import { hasErrors, validateAssignment } from './validators.js';

const fail422 = (errors) =>
  new ApiError(422, 'Please fix the highlighted fields.', { fields: errors, code: 'VALIDATION' });

const clean = (data) => ({
  title: data.title.trim(),
  description: data.description.trim(),
  deadline: new Date(data.deadline).toISOString(), // accepts <input type="datetime-local"> values
  oneDriveLink: data.oneDriveLink.trim(),
  submissionType: data.submissionType,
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
      .filter((a) => a.courseId === courseId)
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

// Drill-down: who has submitted and who has not.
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

// "Yes, I have submitted". Individual: the student acknowledges for themselves.
// Group: only the leader can, and it counts for every member.
export function acknowledgeAssignment(assignmentId) {
  return request(
    ({ db, user, save }) => {
      const assignment = findAssignment(db, assignmentId);
      if (!isEnrolled(db, assignment.courseId, user.id)) {
        throw new ApiError(403, 'You are not enrolled in this course.', { code: 'FORBIDDEN' });
      }
      const now = new Date();
      const record = {
        id: newId('ack'),
        assignmentId,
        studentId: null,
        groupId: null,
        byUserId: user.id,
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
