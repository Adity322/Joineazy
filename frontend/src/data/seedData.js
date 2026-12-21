export const STORAGE_KEY = 'joineazy_dashboard_state_v1';

// Reference date anchored to the assignment window (Dec 18, 2026)
export const REFERENCE_DATE_ISO = '2026-12-18T12:00:00.000Z';

export const SEED_USERS = [
  {
    id: 'prof-1',
    name: 'Dr. Meera Deshmukh',
    role: 'admin',
    email: 'meera.deshmukh@joineazy.edu',
    department: 'Computer Science',
    initials: 'MD',
    title: 'Associate Professor',
  },
  {
    id: 'prof-2',
    name: 'Prof. Arvind Nair',
    role: 'admin',
    email: 'arvind.nair@joineazy.edu',
    department: 'Systems & Software',
    initials: 'AN',
    title: 'Professor',
  },
  {
    id: 'stu-1',
    name: 'Aarav Kulkarni',
    role: 'student',
    email: 'aarav.k@joineazy.edu',
    rollNo: 'CS24B012',
    initials: 'AK',
    semester: 'Sem V',
  },
  {
    id: 'stu-2',
    name: 'Diya Menon',
    role: 'student',
    email: 'diya.m@joineazy.edu',
    rollNo: 'CS24B019',
    initials: 'DM',
    semester: 'Sem V',
  },
  {
    id: 'stu-3',
    name: 'Rohan Chatterjee',
    role: 'student',
    email: 'rohan.c@joineazy.edu',
    rollNo: 'CS24B027',
    initials: 'RC',
    semester: 'Sem V',
  },
  {
    id: 'stu-4',
    name: 'Sneha Verma',
    role: 'student',
    email: 'sneha.v@joineazy.edu',
    rollNo: 'CS24B034',
    initials: 'SV',
    semester: 'Sem V',
  },
  {
    id: 'stu-5',
    name: 'Kabir Malhotra',
    role: 'student',
    email: 'kabir.m@joineazy.edu',
    rollNo: 'CS24B041',
    initials: 'KM',
    semester: 'Sem V',
  },
];

export const SEED_ASSIGNMENTS = [
  {
    id: 'asg-101',
    code: 'CS301-01',
    title: 'Distributed Consensus & Raft Log Replication',
    course: 'CS301 · Distributed Systems',
    description:
      'Implement leader election and log replication for a 5-node Raft cluster simulation. Submit your architecture notes, latency benchmarks, and fault-injection screenshots as a single PDF in the shared Drive folder.',
    dueDate: '2026-12-15',
    driveLink: 'https://drive.google.com/drive/folders/cs301-raft-submissions',
    createdBy: 'prof-1',
    createdAt: '2026-12-01T09:00:00.000Z',
    assignedTo: ['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'],
    priority: 'High',
    submissions: {
      'stu-1': {
        submittedAt: '2026-12-14T16:40:00.000Z',
        note: 'Uploaded Raft benchmark report + Wireshark captures (v2).',
      },
      'stu-2': {
        submittedAt: '2026-12-15T10:12:00.000Z',
        note: 'All 5 partition recovery tests passed.',
      },
      'stu-4': {
        submittedAt: '2026-12-15T14:55:00.000Z',
        note: 'Submitted PDF and test runner logs.',
      },
    },
  },
  {
    id: 'asg-102',
    code: 'CS301-02',
    title: 'LSM-Tree Compaction Strategy Analysis',
    course: 'CS301 · Distributed Systems',
    description:
      'Compare size-tiered vs. leveled compaction under write-heavy and point-lookup workloads. Include write amplification charts and a 2-page technical memo uploaded to the Drive link.',
    dueDate: '2026-12-19',
    driveLink: 'https://drive.google.com/drive/folders/cs301-lsm-compaction',
    createdBy: 'prof-1',
    createdAt: '2026-12-05T11:30:00.000Z',
    assignedTo: ['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'],
    priority: 'High',
    submissions: {
      'stu-1': {
        submittedAt: '2026-12-17T19:20:00.000Z',
        note: 'Included RocksDB trace graphs.',
      },
      'stu-2': {
        submittedAt: '2026-12-18T08:05:00.000Z',
        note: 'Uploaded final memo PDF.',
      },
    },
  },
  {
    id: 'asg-103',
    code: 'CS301-03',
    title: 'CRDT Collaborative Text Editor Design Spec',
    course: 'CS301 · Distributed Systems',
    description:
      'Draft a concise engineering RFC for a conflict-free replicated text editor using RGA or YATA. Cover tombstone garbage collection, offline merge semantics, and state vector sizing.',
    dueDate: '2026-12-23',
    driveLink: 'https://drive.google.com/drive/folders/cs301-crdt-rfc',
    createdBy: 'prof-1',
    createdAt: '2026-12-10T10:15:00.000Z',
    assignedTo: ['stu-1', 'stu-3', 'stu-5'],
    priority: 'Medium',
    submissions: {
      'stu-1': {
        submittedAt: '2026-12-16T21:10:00.000Z',
        note: 'RFC v1 uploaded with sequence diagrams.',
      },
    },
  },
  {
    id: 'asg-104',
    code: 'CS301-04',
    title: 'Zero-Downtime Schema Migration Playbook',
    course: 'CS301 · Distributed Systems',
    description:
      'Document an expand-and-contract PostgreSQL migration strategy for splitting a high-throughput orders table without locking writes. Upload your SQL scripts and rollback checklist.',
    dueDate: '2026-12-28',
    driveLink: 'https://drive.google.com/drive/folders/cs301-schema-playbook',
    createdBy: 'prof-1',
    createdAt: '2026-12-12T14:00:00.000Z',
    assignedTo: ['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'],
    priority: 'Normal',
    submissions: {},
  },
  {
    id: 'asg-201',
    code: 'SE304-01',
    title: 'Frontend Accessibility & Keyboard Audit',
    course: 'SE304 · Human-Computer Systems',
    description:
      'Perform a WCAG 2.2 AA audit on a multi-pane web workspace. Submit your focus-trap matrix, contrast ratio report, and screen-reader walkthrough recording to the Drive folder.',
    dueDate: '2026-12-16',
    driveLink: 'https://drive.google.com/drive/folders/se304-a11y-audit',
    createdBy: 'prof-2',
    createdAt: '2026-12-02T08:45:00.000Z',
    assignedTo: ['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'],
    priority: 'High',
    submissions: {
      'stu-1': {
        submittedAt: '2026-12-15T18:30:00.000Z',
        note: 'Audit sheet + VoiceOver screen capture.',
      },
      'stu-2': {
        submittedAt: '2026-12-16T11:20:00.000Z',
        note: 'Full WCAG checklist completed.',
      },
      'stu-3': {
        submittedAt: '2026-12-16T15:05:00.000Z',
        note: 'Uploaded report PDF.',
      },
      'stu-4': {
        submittedAt: '2026-12-16T16:40:00.000Z',
        note: 'Submitted contrast and focus order table.',
      },
    },
  },
  {
    id: 'asg-202',
    code: 'SE304-02',
    title: 'Design System Token Architecture',
    course: 'SE304 · Human-Computer Systems',
    description:
      'Define a three-tier semantic token hierarchy (primitive, semantic, component) supporting light and dark modes with 1px hairline borders and tabular typography.',
    dueDate: '2026-12-21',
    driveLink: 'https://drive.google.com/drive/folders/se304-design-tokens',
    createdBy: 'prof-2',
    createdAt: '2026-12-08T13:20:00.000Z',
    assignedTo: ['stu-1', 'stu-2', 'stu-4', 'stu-5'],
    priority: 'Medium',
    submissions: {
      'stu-2': {
        submittedAt: '2026-12-17T14:15:00.000Z',
        note: 'JSON tokens + Figma variable export.',
      },
    },
  },
  {
    id: 'asg-203',
    code: 'SE304-03',
    title: 'Client-Side State Persistence & Optimistic UI',
    course: 'SE304 · Human-Computer Systems',
    description:
      'Build a resilience matrix comparing localStorage, IndexedDB, and BroadcastChannel synchronization for multi-tab web apps. Upload your case study and benchmark notebook.',
    dueDate: '2026-12-27',
    driveLink: 'https://drive.google.com/drive/folders/se304-state-persistence',
    createdBy: 'prof-2',
    createdAt: '2026-12-13T16:00:00.000Z',
    assignedTo: ['stu-2', 'stu-3', 'stu-4'],
    priority: 'Normal',
    submissions: {},
  },
];

export const SEED_ACTIVITIES = [
  {
    id: 'act-1',
    type: 'submission',
    actorId: 'stu-2',
    assignmentId: 'asg-102',
    assignmentCode: 'CS301-02',
    summary: 'Verified submission for LSM-Tree Compaction Strategy Analysis',
    timestamp: '2026-12-18T08:05:00.000Z',
  },
  {
    id: 'act-2',
    type: 'submission',
    actorId: 'stu-1',
    assignmentId: 'asg-102',
    assignmentCode: 'CS301-02',
    summary: 'Verified submission for LSM-Tree Compaction Strategy Analysis',
    timestamp: '2026-12-17T19:20:00.000Z',
  },
  {
    id: 'act-3',
    type: 'submission',
    actorId: 'stu-2',
    assignmentId: 'asg-202',
    assignmentCode: 'SE304-02',
    summary: 'Verified submission for Design System Token Architecture',
    timestamp: '2026-12-17T14:15:00.000Z',
  },
  {
    id: 'act-4',
    type: 'submission',
    actorId: 'stu-1',
    assignmentId: 'asg-103',
    assignmentCode: 'CS301-03',
    summary: 'Verified submission for CRDT Collaborative Text Editor Design Spec',
    timestamp: '2026-12-16T21:10:00.000Z',
  },
  {
    id: 'act-5',
    type: 'created',
    actorId: 'prof-2',
    assignmentId: 'asg-203',
    assignmentCode: 'SE304-03',
    summary: 'Published Client-Side State Persistence & Optimistic UI to 3 students',
    timestamp: '2026-12-13T16:00:00.000Z',
  },
  {
    id: 'act-6',
    type: 'created',
    actorId: 'prof-1',
    assignmentId: 'asg-104',
    assignmentCode: 'CS301-04',
    summary: 'Published Zero-Downtime Schema Migration Playbook to all students',
    timestamp: '2026-12-12T14:00:00.000Z',
  },
];

export function createInitialState() {
  return {
    currentUserId: 'stu-1',
    assignments: SEED_ASSIGNMENTS,
    activities: SEED_ACTIVITIES,
    theme: 'light',
  };
}
