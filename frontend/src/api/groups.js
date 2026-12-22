import { ApiError, newId } from './db.js';
import { request } from './session.js';
import { assertCourseAccess, groupOf, groupView, isEnrolled } from './selectors.js';
import { MAX_GROUP_SIZE, hasErrors, validateGroupName } from './validators.js';

export function listGroups(courseId) {
  return request(({ db, user }) => {
    assertCourseAccess(db, user, courseId);
    return db.groups
      .filter((g) => g.courseId === courseId)
      .map((g) => ({ ...groupView(db, g, user.id), isFull: g.memberIds.length >= MAX_GROUP_SIZE }));
  });
}

export function getMyGroup(courseId) {
  return request(
    ({ db, user }) => {
      assertCourseAccess(db, user, courseId);
      const group = groupOf(db, courseId, user.id);
      return group ? groupView(db, group, user.id) : null;
    },
    { role: 'student' }
  );
}

export function createGroup(courseId, { name } = {}) {
  return request(
    ({ db, user, save }) => {
      assertCourseAccess(db, user, courseId);
      const errors = validateGroupName(name);
      if (hasErrors(errors)) {
        throw new ApiError(422, 'Please fix the highlighted fields.', { fields: errors, code: 'VALIDATION' });
      }
      if (groupOf(db, courseId, user.id)) {
        throw new ApiError(409, 'You are already in a group for this course.', { code: 'ALREADY_IN_GROUP' });
      }
      const clean = name.trim();
      if (db.groups.some((g) => g.courseId === courseId && g.name.toLowerCase() === clean.toLowerCase())) {
        throw new ApiError(409, 'A group with this name already exists in this course.', {
          fields: { name: 'That group name is taken. Try another.' },
          code: 'GROUP_NAME_TAKEN',
        });
      }
      const group = {
        id: newId('grp'),
        courseId,
        name: clean,
        leaderId: user.id, // creator becomes the leader
        memberIds: [user.id],
        createdAt: new Date().toISOString(),
      };
      db.groups.push(group);
      save();
      return groupView(db, group, user.id);
    },
    { role: 'student' }
  );
}

export function joinGroup(groupId) {
  return request(
    ({ db, user, save }) => {
      const group = db.groups.find((g) => g.id === groupId);
      if (!group) throw new ApiError(404, 'Group not found.', { code: 'NOT_FOUND' });
      if (!isEnrolled(db, group.courseId, user.id)) {
        throw new ApiError(403, 'You are not enrolled in this course.', { code: 'FORBIDDEN' });
      }
      if (groupOf(db, group.courseId, user.id)) {
        throw new ApiError(409, 'You are already in a group for this course.', { code: 'ALREADY_IN_GROUP' });
      }
      if (group.memberIds.length >= MAX_GROUP_SIZE) {
        throw new ApiError(409, `This group is full (max ${MAX_GROUP_SIZE} members).`, { code: 'GROUP_FULL' });
      }
      group.memberIds.push(user.id);
      save();
      return groupView(db, group, user.id);
    },
    { role: 'student' }
  );
}

// Members can leave. A leader can only leave an otherwise empty group, which
// then disappears (a group with acknowledged work keeps its leader).
export function leaveGroup(groupId) {
  return request(
    ({ db, user, save }) => {
      const group = db.groups.find((g) => g.id === groupId);
      if (!group || !group.memberIds.includes(user.id)) {
        throw new ApiError(404, 'You are not a member of this group.', { code: 'NOT_FOUND' });
      }
      const isLeader = group.leaderId === user.id;
      if (isLeader && group.memberIds.length > 1) {
        throw new ApiError(409, 'Leaders cannot leave while other members are in the group.', { code: 'LEADER_CANNOT_LEAVE' });
      }
      if (group.memberIds.length === 1) {
        const hasAck = db.acknowledgements.some((a) => a.groupId === group.id);
        if (hasAck) {
          throw new ApiError(409, 'This group has acknowledged work and cannot be dissolved.', { code: 'GROUP_LOCKED' });
        }
        db.groups = db.groups.filter((g) => g.id !== group.id);
      } else {
        group.memberIds = group.memberIds.filter((id) => id !== user.id);
      }
      save();
      return { left: true };
    },
    { role: 'student' }
  );
}
