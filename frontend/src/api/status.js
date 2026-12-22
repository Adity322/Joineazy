import { brief, groupOf, studentsOfCourse, userById } from './selectors.js';

const isPastDeadline = (assignment, now) => new Date(assignment.deadline).getTime() < now;

// What one student sees for one assignment.
// state: 'acknowledged' | 'pending' | 'overdue' | 'no-group'
export function studentStatus(db, assignment, student, now = Date.now()) {
  const overdue = isPastDeadline(assignment, now);

  if (assignment.submissionType === 'individual') {
    const ack = db.acknowledgements.find(
      (a) => a.assignmentId === assignment.id && a.studentId === student.id
    );
    if (ack) {
      return { state: 'acknowledged', ackedAt: ack.at, ackedBy: brief(student), late: ack.late, group: null, isLeader: false, canAcknowledge: false };
    }
    return { state: overdue ? 'overdue' : 'pending', ackedAt: null, ackedBy: null, late: false, group: null, isLeader: false, canAcknowledge: true };
  }

  const group = groupOf(db, assignment.courseId, student.id);
  if (!group) {
    return { state: 'no-group', ackedAt: null, ackedBy: null, late: false, group: null, isLeader: false, canAcknowledge: false };
  }
  const isLeader = group.leaderId === student.id;
  const groupInfo = {
    id: group.id,
    name: group.name,
    leader: brief(userById(db, group.leaderId)),
    memberCount: group.memberIds.length,
  };
  const ack = db.acknowledgements.find(
    (a) => a.assignmentId === assignment.id && a.groupId === group.id
  );
  if (ack) {
    return { state: 'acknowledged', ackedAt: ack.at, ackedBy: brief(userById(db, ack.byUserId)), late: ack.late, group: groupInfo, isLeader, canAcknowledge: false };
  }
  return { state: overdue ? 'overdue' : 'pending', ackedAt: null, ackedBy: null, late: false, group: groupInfo, isLeader, canAcknowledge: isLeader };
}

// Professor-side progress: students (individual) or groups (group).
export function trackingFor(db, assignment) {
  const submitted = [];
  const pending = [];
  let noGroupStudents = [];
  let unit;

  if (assignment.submissionType === 'individual') {
    unit = 'student';
    studentsOfCourse(db, assignment.courseId).forEach((student) => {
      const ack = db.acknowledgements.find(
        (a) => a.assignmentId === assignment.id && a.studentId === student.id
      );
      const item = { id: student.id, name: student.name, rollNo: student.rollNo || null };
      if (ack) submitted.push({ ...item, ackedAt: ack.at, late: ack.late });
      else pending.push(item);
    });
  } else {
    unit = 'group';
    db.groups
      .filter((g) => g.courseId === assignment.courseId)
      .forEach((group) => {
        const ack = db.acknowledgements.find(
          (a) => a.assignmentId === assignment.id && a.groupId === group.id
        );
        const item = {
          id: group.id,
          name: group.name,
          leader: brief(userById(db, group.leaderId)),
          members: group.memberIds.map((id) => brief(userById(db, id))),
        };
        if (ack) {
          submitted.push({ ...item, ackedAt: ack.at, late: ack.late, ackedBy: brief(userById(db, ack.byUserId)) });
        } else {
          pending.push(item);
        }
      });
    // Enrolled students who are not in any group cannot submit yet.
    noGroupStudents = studentsOfCourse(db, assignment.courseId)
      .filter((s) => !groupOf(db, assignment.courseId, s.id))
      .map(brief);
  }

  submitted.sort((a, b) => new Date(b.ackedAt) - new Date(a.ackedAt));
  pending.sort((a, b) => a.name.localeCompare(b.name));
  const total = submitted.length + pending.length;
  return {
    unit,
    total,
    submitted: submitted.length,
    pending: pending.length,
    percent: total ? Math.round((submitted.length / total) * 100) : 0,
    submittedList: submitted,
    pendingList: pending,
    noGroupStudents,
  };
}

export function assignmentView(db, assignment, user, now = Date.now()) {
  const course = db.courses.find((c) => c.id === assignment.courseId);
  const view = {
    ...assignment,
    course: course ? { id: course.id, code: course.code, name: course.name } : null,
    isOverdue: isPastDeadline(assignment, now),
  };
  if (user.role === 'student') {
    view.myStatus = studentStatus(db, assignment, user, now);
  } else {
    const { submittedList, pendingList, noGroupStudents, ...summary } = trackingFor(db, assignment);
    view.tracking = summary;
  }
  return view;
}
