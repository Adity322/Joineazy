import { hashPassword } from './crypto.js';

export const DEMO_PASSWORD = 'Demo@2026';

// Deadlines are relative to first load, so the demo always shows a healthy mix
// of overdue, due-soon and upcoming work no matter when it is opened.
const DAY = 24 * 60 * 60 * 1000;
const at = (days, hour = 17, minute = 30) => {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export function buildSeed() {
  const pw = hashPassword(DEMO_PASSWORD);
  const createdAt = at(-30);

  const users = [
    { id: 'prof-1', name: 'Dr. Meera Deshmukh', email: 'meera.deshmukh@joineazy.edu', role: 'professor', department: 'Computer Science', passwordHash: pw, createdAt },
    { id: 'prof-2', name: 'Prof. Arvind Nair', email: 'arvind.nair@joineazy.edu', role: 'professor', department: 'Systems & Software', passwordHash: pw, createdAt },
    { id: 'stu-1', name: 'Aarav Kulkarni', email: 'aarav.k@joineazy.edu', role: 'student', rollNo: 'CS24B012', passwordHash: pw, createdAt },
    { id: 'stu-2', name: 'Diya Menon', email: 'diya.m@joineazy.edu', role: 'student', rollNo: 'CS24B019', passwordHash: pw, createdAt },
    { id: 'stu-3', name: 'Rohan Chatterjee', email: 'rohan.c@joineazy.edu', role: 'student', rollNo: 'CS24B027', passwordHash: pw, createdAt },
    { id: 'stu-4', name: 'Sneha Verma', email: 'sneha.v@joineazy.edu', role: 'student', rollNo: 'CS24B034', passwordHash: pw, createdAt },
    { id: 'stu-5', name: 'Kabir Malhotra', email: 'kabir.m@joineazy.edu', role: 'student', rollNo: 'CS24B041', passwordHash: pw, createdAt },
  ];

  const courses = [
    { id: 'crs-cs301', code: 'CS301', name: 'Distributed Systems', description: 'Consensus, replication and fault tolerance.', professorId: 'prof-1', accent: 'indigo' },
    { id: 'crs-cs312', code: 'CS312', name: 'Software Engineering', description: 'Agile delivery, design docs and team projects.', professorId: 'prof-1', accent: 'emerald' },
    { id: 'crs-cs320', code: 'CS320', name: 'Operating Systems', description: 'Scheduling, memory management and file systems.', professorId: 'prof-2', accent: 'amber' },
    { id: 'crs-cs330', code: 'CS330', name: 'Computer Networks', description: 'Protocols, routing and network design.', professorId: 'prof-2', accent: 'rose' },
  ];

  const enrollments = [
    ...['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'].map((studentId) => ({ courseId: 'crs-cs301', studentId })),
    ...['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'].map((studentId) => ({ courseId: 'crs-cs312', studentId })),
    ...['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'].map((studentId) => ({ courseId: 'crs-cs320', studentId })),
    ...['stu-1', 'stu-3', 'stu-5'].map((studentId) => ({ courseId: 'crs-cs330', studentId })),
  ];

  // CS312 has two groups and Kabir (stu-5) is in none, so the "no group"
  // state is visible. CS320/CS330 have no groups yet: create/join from scratch.
  const groups = [
    { id: 'grp-orbit', courseId: 'crs-cs312', name: 'Team Orbit', leaderId: 'stu-1', memberIds: ['stu-1', 'stu-2'], createdAt: at(-20) },
    { id: 'grp-byte', courseId: 'crs-cs312', name: 'Byte Brigade', leaderId: 'stu-3', memberIds: ['stu-3', 'stu-4'], createdAt: at(-19) },
  ];

  const base = { createdBy: 'prof-1', createdAt: at(-14), updatedAt: at(-14) };
  const assignments = [
    { ...base, id: 'asg-raft', courseId: 'crs-cs301', title: 'Raft Log Replication', description: 'Implement leader election and log replication for a 5-node Raft cluster simulation. Include benchmarks and fault-injection screenshots.', deadline: at(-4), oneDriveLink: 'https://1drv.ms/f/s!raft-submissions', submissionType: 'individual' },
    { ...base, id: 'asg-lsm', courseId: 'crs-cs301', title: 'LSM-Tree Compaction Analysis', description: 'Compare size-tiered and leveled compaction under write-heavy workloads. Add write amplification charts and a 2-page memo.', deadline: at(2), oneDriveLink: 'https://1drv.ms/f/s!lsm-compaction', submissionType: 'individual' },
    { ...base, id: 'asg-paxos', courseId: 'crs-cs301', title: 'Paxos vs Raft Essay', description: 'Write a short comparative essay on Multi-Paxos and Raft, covering understandability and failure handling.', deadline: at(9), oneDriveLink: 'https://1drv.ms/f/s!paxos-essay', submissionType: 'individual' },
    { ...base, id: 'asg-sprint', courseId: 'crs-cs312', title: 'Sprint Planning & Backlog Report', description: 'As a team, produce a prioritised product backlog and a sprint plan with story points and acceptance criteria.', deadline: at(-1), oneDriveLink: 'https://1drv.ms/f/s!sprint-report', submissionType: 'group' },
    { ...base, id: 'asg-design', courseId: 'crs-cs312', title: 'System Design Document', description: 'Deliver a system design document with architecture diagram, data model and API contract for your team project.', deadline: at(5), oneDriveLink: 'https://1drv.ms/f/s!design-doc', submissionType: 'group' },
    { ...base, id: 'asg-retro', courseId: 'crs-cs312', title: 'Personal Retrospective', description: 'Reflect individually on what went well, what did not, and what you would change in the next sprint.', deadline: at(12), oneDriveLink: 'https://1drv.ms/f/s!retro-notes', submissionType: 'individual' },
    { ...base, createdBy: 'prof-2', id: 'asg-sched', courseId: 'crs-cs320', title: 'CPU Scheduler Simulator', description: 'Build a simulator for FCFS, SJF and Round Robin scheduling and compare average waiting times on sample workloads.', deadline: at(3), oneDriveLink: 'https://1drv.ms/f/s!cpu-scheduler', submissionType: 'individual' },
    { ...base, createdBy: 'prof-2', id: 'asg-paging', courseId: 'crs-cs320', title: 'Virtual Memory Paging Lab', description: 'In groups, implement FIFO, LRU and Optimal page replacement and report page fault rates for the provided traces.', deadline: at(10), oneDriveLink: 'https://1drv.ms/f/s!paging-lab', submissionType: 'group' },
    { ...base, createdBy: 'prof-2', id: 'asg-subnet', courseId: 'crs-cs330', title: 'Subnetting Workbook', description: 'Complete the subnetting and VLSM workbook. Show your working for every address plan.', deadline: at(-2), oneDriveLink: 'https://1drv.ms/f/s!subnet-workbook', submissionType: 'individual' },
    { ...base, createdBy: 'prof-2', id: 'asg-protocol', courseId: 'crs-cs330', title: 'Custom Protocol Design', description: 'Design a lightweight application-layer protocol with message formats, state machine and a reference implementation.', deadline: at(8), oneDriveLink: 'https://1drv.ms/f/s!protocol-design', submissionType: 'group' },
  ];

  const ack = (id, assignmentId, who, days, late = false) => ({
    id,
    assignmentId,
    studentId: who.studentId || null,
    groupId: who.groupId || null,
    byUserId: who.by,
    at: at(days, 11, 15),
    late,
  });

  const acknowledgements = [
    ack('ack-1', 'asg-raft', { studentId: 'stu-1', by: 'stu-1' }, -6),
    ack('ack-2', 'asg-raft', { studentId: 'stu-2', by: 'stu-2' }, -5),
    ack('ack-3', 'asg-raft', { studentId: 'stu-4', by: 'stu-4' }, -3, true),
    ack('ack-4', 'asg-lsm', { studentId: 'stu-1', by: 'stu-1' }, -1),
    ack('ack-5', 'asg-sprint', { groupId: 'grp-orbit', by: 'stu-1' }, -2),
    ack('ack-6', 'asg-sched', { studentId: 'stu-2', by: 'stu-2' }, -1),
    ack('ack-7', 'asg-sched', { studentId: 'stu-3', by: 'stu-3' }, 0),
    ack('ack-8', 'asg-subnet', { studentId: 'stu-1', by: 'stu-1' }, -3),
  ];

  return { users, courses, enrollments, groups, assignments, acknowledgements };
}
