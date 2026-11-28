export const classes = [
  {
    id: 'se301',
    code: 'SE-301',
    name: 'Software Design & Architecture',
    teacher: 'Dr. Ayesha Khan',
    section: 'Morning',
  },
  {
    id: 'mad220',
    code: 'MAD-220',
    name: 'Mobile Application Development',
    teacher: 'Mr. Bilal Ahmed',
    section: 'Morning',
  },
  {
    id: 'db205',
    code: 'DB-205',
    name: 'Database Systems',
    teacher: 'Ms. Sara Malik',
    section: 'Morning',
  },
];

export const announcements = [
  {
    id: 'a1',
    classId: 'mad220',
    title: 'Quiz 2 next week',
    body: 'Quiz covers Expo Router and FlatList. Bring your laptops.',
    date: '2026-12-01',
  },
  {
    id: 'a2',
    classId: 'mad220',
    title: 'Project week 9–10 due',
    body: 'Submit the static screen shell with navigation only.',
    date: '2026-11-28',
  },
  {
    id: 'a3',
    classId: 'se301',
    title: 'Architecture diagram submission',
    body: 'Upload your component diagram to the class Drive folder.',
    date: '2026-11-30',
  },
  {
    id: 'a4',
    classId: 'db205',
    title: 'Lab 4 attendance',
    body: 'Attendance for Lab 4 has been marked. Check marksheet.',
    date: '2026-12-02',
  },
];

export const materials = [
  {
    id: 'm1',
    classId: 'mad220',
    title: 'Lecture 15 — Navigation slides',
    type: 'PDF',
    link: 'https://example.com/mad-lecture-15.pdf',
  },
  {
    id: 'm2',
    classId: 'mad220',
    title: 'Starter Expo Router notes',
    type: 'Link',
    link: 'https://docs.expo.dev/router/introduction/',
  },
  {
    id: 'm3',
    classId: 'se301',
    title: 'Design patterns checklist',
    type: 'DOC',
    link: 'https://example.com/se301-patterns.docx',
  },
  {
    id: 'm4',
    classId: 'db205',
    title: 'SQL practice sheet',
    type: 'PDF',
    link: 'https://example.com/db205-sql.pdf',
  },
];

export const marks = [
  { id: 'mk1', classId: 'mad220', field: 'Lab Presence', value: '8 / 10' },
  { id: 'mk2', classId: 'mad220', field: 'Quiz 1', value: '7.5 / 10' },
  { id: 'mk3', classId: 'mad220', field: 'Assignment 1 (commented)', value: 'Good structure' },
  { id: 'mk4', classId: 'se301', field: 'Lab Presence', value: '9 / 10' },
  { id: 'mk5', classId: 'se301', field: 'Mid term (partial)', value: 'Pending' },
  { id: 'mk6', classId: 'db205', field: 'Lab Presence', value: '10 / 10' },
];

export const wikiPosts = [
  {
    id: 'w1',
    title: 'How to join a class with invite code',
    body: 'Open My Classes, tap Join, enter the code from your TA.',
    author: 'Admin',
    status: 'approved',
  },
  {
    id: 'w2',
    title: 'Where past papers live later',
    body: 'Resource hub links will appear under Class Home when teachers paste them.',
    author: 'Admin',
    status: 'approved',
  },
];

export const pendingPosts = [
  {
    id: 'p1',
    title: 'Printsrv tip for seniors',
    body: 'Ask a TA before sharing folder paths publicly.',
    author: 'Student BSEF24M015',
    status: 'pending',
  },
  {
    id: 'p2',
    title: 'Hostel Wi-Fi ports',
    body: 'Draft guide for common blocked ports on campus Wi-Fi.',
    author: 'Student BSEF24M042',
    status: 'pending',
  },
];
