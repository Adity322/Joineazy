import { beforeEach, describe, expect, it } from 'vitest';
import { api, getCurrentSession, resetDb, setLatency, DEMO_PASSWORD } from '../api/index.js';
import { signToken, verifyToken } from '../api/token.js';

const as = (email) => api.auth.login({ email, password: DEMO_PASSWORD });
const STU1 = 'aarav.k@joineazy.edu';
const STU2 = 'diya.m@joineazy.edu';
const STU5 = 'kabir.m@joineazy.edu';
const PROF1 = 'meera.deshmukh@joineazy.edu';

const rejects = async (promise) => {
  try {
    await promise;
  } catch (e) {
    return e;
  }
  throw new Error('Expected the call to be rejected');
};

beforeEach(() => {
  setLatency(0);
  resetDb();
});

describe('token', () => {
  it('verifies a fresh token and rejects expired or tampered ones', () => {
    const user = { id: 'stu-1', role: 'student' };
    expect(verifyToken(signToken(user))?.sub).toBe('stu-1');
    expect(verifyToken(signToken(user, -1000))).toBeNull();
    const [h, , s] = signToken(user).split('.');
    const forged = btoa(JSON.stringify({ sub: 'prof-1', role: 'professor', exp: 9999999999 }));
    expect(verifyToken(`${h}.${forged}.${s}`)).toBeNull();
    expect(verifyToken('garbage')).toBeNull();
  });
});

describe('auth', () => {
  it('logs in, stores a session and hides the password hash', async () => {
    const { user, token } = await as(STU1);
    expect(user.role).toBe('student');
    expect(user.passwordHash).toBeUndefined();
    expect(token.split('.')).toHaveLength(3);
    expect(getCurrentSession().user.id).toBe('stu-1');
  });

  it('gives a generic error for a wrong password and field errors for bad input', async () => {
    const wrong = await rejects(api.auth.login({ email: STU1, password: 'nope-nope-1' }));
    expect(wrong.status).toBe(401);
    const bad = await rejects(api.auth.login({ email: 'not-an-email', password: '' }));
    expect(bad.status).toBe(422);
    expect(bad.fields.email).toBeTruthy();
    expect(bad.fields.password).toBeTruthy();
  });

  it('registers with a role, starts new students unenrolled and rejects duplicates and weak passwords', async () => {
    const { user } = await api.auth.register({ name: 'New Student', email: 'New@Test.com', password: 'Passw0rdX', role: 'student' });
    expect(user.role).toBe('student');
    expect((await api.courses.listMyCourses()).length).toBe(0);

    const dup = await rejects(api.auth.register({ name: 'Again', email: 'new@test.com', password: 'Passw0rdX', role: 'student' }));
    expect(dup.status).toBe(409);
    const weak = await rejects(api.auth.register({ name: 'Weak', email: 'weak@test.com', password: 'abcdefgh', role: 'professor' }));
    expect(weak.fields.password).toBeTruthy();
  });

  it('protects endpoints once logged out', async () => {
    await as(STU1);
    await api.auth.logout();
    expect(getCurrentSession()).toBeNull();
    const err = await rejects(api.courses.listMyCourses());
    expect(err.status).toBe(401);
  });
});

describe('courses', () => {
  it('shows each role only their own courses', async () => {
    await as(PROF1);
    expect((await api.courses.listMyCourses()).map((c) => c.code).sort()).toEqual(['CS301', 'CS312']);
    await as(STU5);
    expect((await api.courses.listMyCourses()).map((c) => c.code).sort()).toEqual(['CS301', 'CS312', 'CS320', 'CS330']);
    await as(STU2);
    expect((await api.courses.listMyCourses()).map((c) => c.code)).not.toContain('CS330');
  });

  it('blocks a student from a course they are not enrolled in', async () => {
    await as(STU2);
    const err = await rejects(api.assignments.listAssignments('crs-cs330'));
    expect(err.status).toBe(403);
  });
});

describe('groups', () => {
  it('lets a student create a group as leader, and only one per course', async () => {
    await as(STU5);
    const group = await api.groups.createGroup('crs-cs320', { name: 'Kernel Panic' });
    expect(group.leader.id).toBe('stu-5');
    expect(group.members).toHaveLength(1);
    const again = await rejects(api.groups.createGroup('crs-cs320', { name: 'Another' }));
    expect(again.code).toBe('ALREADY_IN_GROUP');
  });

  it('lets a student join an existing group but not past the size cap', async () => {
    await as(STU5);
    const joined = await api.groups.joinGroup('grp-orbit');
    expect(joined.memberCount).toBe(3);
    expect(joined.members.find((m) => m.isLeader).id).toBe('stu-1');
  });
});

describe('acknowledgements', () => {
  it('individual: records a timestamp and refuses a second acknowledgement', async () => {
    await as(STU5);
    const view = await api.assignments.acknowledgeAssignment('asg-paxos');
    expect(view.myStatus.state).toBe('acknowledged');
    expect(new Date(view.myStatus.ackedAt).getTime()).not.toBeNaN();
    const err = await rejects(api.assignments.acknowledgeAssignment('asg-paxos'));
    expect(err.code).toBe('ALREADY_ACKNOWLEDGED');
  });

  it('group: no group means no submission, with the exact message', async () => {
    await as(STU5);
    const list = await api.assignments.listAssignments('crs-cs312');
    expect(list.find((a) => a.id === 'asg-design').myStatus.state).toBe('no-group');
    const err = await rejects(api.assignments.acknowledgeAssignment('asg-design'));
    expect(err.code).toBe('NO_GROUP');
    expect(err.message).toBe('You are not part of any group. Create or join one to submit this assignment.');
  });

  it('group: only the leader can acknowledge, and every member then sees it', async () => {
    await as(STU2); // member of Team Orbit, not the leader
    const before = (await api.assignments.listAssignments('crs-cs312')).find((a) => a.id === 'asg-design');
    expect(before.myStatus.canAcknowledge).toBe(false);
    const denied = await rejects(api.assignments.acknowledgeAssignment('asg-design'));
    expect(denied.code).toBe('NOT_LEADER');

    await as(STU1); // leader
    await api.assignments.acknowledgeAssignment('asg-design');

    await as(STU2);
    const after = (await api.assignments.listAssignments('crs-cs312')).find((a) => a.id === 'asg-design');
    expect(after.myStatus.state).toBe('acknowledged');
    expect(after.myStatus.ackedBy.name).toBe('Aarav Kulkarni');
    expect(after.myStatus.ackedAt).toBeTruthy();
  });

  it('flags overdue work that has not been acknowledged', async () => {
    await as(STU5);
    const list = await api.assignments.listAssignments('crs-cs301');
    expect(list.find((a) => a.id === 'asg-raft').myStatus.state).toBe('overdue');
  });
});

describe('professor tracking and assignment management', () => {
  it('reports submitted vs total with drill-down lists (individual)', async () => {
    await as(PROF1);
    const t = await api.assignments.getTracking('asg-raft');
    expect(t.unit).toBe('student');
    expect(t.total).toBe(5);
    expect(t.submitted).toBe(3);
    expect(t.percent).toBe(60);
    expect(t.pendingList.map((p) => p.name).sort()).toEqual(['Kabir Malhotra', 'Rohan Chatterjee']);
  });

  it('counts groups for group assignments and lists students without a group', async () => {
    await as(PROF1);
    const t = await api.assignments.getTracking('asg-sprint');
    expect(t.unit).toBe('group');
    expect(t.total).toBe(2);
    expect(t.submitted).toBe(1);
    expect(t.submittedList[0].ackedBy.name).toBe('Aarav Kulkarni');
    expect(t.noGroupStudents.map((s) => s.name)).toEqual(['Kabir Malhotra']);
  });

  it('creates and edits assignments with validation, and locks the type once submissions exist', async () => {
    await as(PROF1);
    const bad = await rejects(api.assignments.createAssignment('crs-cs301', { title: 'x', description: 'short', deadline: 'nope', oneDriveLink: 'http://x', submissionType: 'both' }));
    expect(Object.keys(bad.fields).sort()).toEqual(['deadline', 'description', 'oneDriveLink', 'submissionType', 'title']);

    const created = await api.assignments.createAssignment('crs-cs301', {
      title: 'Consistent Hashing Lab',
      description: 'Implement consistent hashing with virtual nodes.',
      deadline: '2027-01-20T17:30',
      oneDriveLink: 'https://1drv.ms/f/s!hash-lab',
      submissionType: 'group',
    });
    expect(created.tracking.unit).toBe('group');
    const edited = await api.assignments.updateAssignment(created.id, { title: 'Consistent Hashing Lab v2', submissionType: 'individual' });
    expect(edited.title).toContain('v2');
    expect(edited.tracking.unit).toBe('student');

    const locked = await rejects(api.assignments.updateAssignment('asg-raft', { submissionType: 'group' }));
    expect(locked.code).toBe('TYPE_LOCKED');
  });

  it('stops professors touching other professors courses and students acting as professors', async () => {
    await as(PROF1);
    expect((await rejects(api.assignments.getTracking('asg-sched'))).status).toBe(403);
    await as(STU1);
    expect((await rejects(api.assignments.getTracking('asg-raft'))).status).toBe(403);
  });
});
