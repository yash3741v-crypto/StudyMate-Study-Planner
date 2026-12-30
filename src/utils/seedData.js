import { addDaysISO, getTodayISO, toLocalISO } from './dateUtils';

export const SUBJECT_COLORS = [
  '#4f46e5', // Indigo
  '#2563eb', // Blue
  '#7c3aed', // Violet
  '#0891b2', // Cyan
  '#059669', // Emerald
  '#d97706', // Amber
  '#e11d48', // Rose
  '#db2777', // Pink
  '#0d9488', // Teal
  '#ea580c', // Orange
];

export const NOTE_CATEGORIES = [
  'Lecture',
  'Exam Prep',
  'Summary',
  'Reference',
  'Project',
  'Personal',
];

export function createSeedData() {
  const today = getTodayISO();
  const now = new Date();
  const nowISO = now.toISOString();

  // Compute dates in previous months so monthly charts look realistic immediately
  const prevMonth1 = toLocalISO(new Date(now.getFullYear(), now.getMonth() - 1, 12));
  const prevMonth2 = toLocalISO(new Date(now.getFullYear(), now.getMonth() - 2, 18));
  const prevMonth3 = toLocalISO(new Date(now.getFullYear(), now.getMonth() - 3, 9));

  const subjects = [
    {
      id: 'sub-dsa',
      name: 'Data Structures & Algorithms',
      description: 'Trees, graphs, dynamic programming, complexity analysis, and interview problem solving.',
      color: '#4f46e5',
      targetHours: 24,
      createdAt: nowISO,
    },
    {
      id: 'sub-web',
      name: 'Web Development',
      description: 'React, Tailwind CSS, REST APIs, state management, and responsive frontend engineering.',
      color: '#2563eb',
      targetHours: 20,
      createdAt: nowISO,
    },
    {
      id: 'sub-dbms',
      name: 'Database Systems',
      description: 'SQL queries, normalization, indexing, ACID transactions, and ER modeling.',
      color: '#0891b2',
      targetHours: 16,
      createdAt: nowISO,
    },
    {
      id: 'sub-os',
      name: 'Operating Systems',
      description: 'Process scheduling, deadlocks, memory management, virtual memory, and file systems.',
      color: '#7c3aed',
      targetHours: 18,
      createdAt: nowISO,
    },
    {
      id: 'sub-math',
      name: 'Discrete Mathematics',
      description: 'Combinatorics, graph theory, propositional logic, recurrence relations, and proofs.',
      color: '#059669',
      targetHours: 14,
      createdAt: nowISO,
    },
    {
      id: 'sub-cn',
      name: 'Computer Networks',
      description: 'OSI model, TCP/IP, HTTP/HTTPS, routing protocols, DNS, and socket programming.',
      color: '#d97706',
      targetHours: 12,
      createdAt: nowISO,
    },
  ];

  const tasks = [
    {
      id: 'task-1',
      title: 'Solve 5 Dynamic Programming problems',
      description: 'Complete Knapsack, LIS, Coin Change, LCS, and Edit Distance on LeetCode.',
      subjectId: 'sub-dsa',
      dueDate: today,
      priority: 'High',
      status: 'In Progress',
      createdAt: nowISO,
    },
    {
      id: 'task-2',
      title: 'Finish StudyMate portfolio documentation',
      description: 'Write clear README with architecture overview, screenshots, and deployment steps.',
      subjectId: 'sub-web',
      dueDate: today,
      priority: 'High',
      status: 'Pending',
      createdAt: nowISO,
    },
    {
      id: 'task-3',
      title: 'Revise BCNF & 3NF normalization slides',
      description: 'Review functional dependency closure examples before lab quiz.',
      subjectId: 'sub-dbms',
      dueDate: today,
      priority: 'Medium',
      status: 'Completed',
      createdAt: nowISO,
    },
    {
      id: 'task-4',
      title: 'SQL Joins & Subqueries Lab Assignment',
      description: 'Submit queries 1-12 for the University Course Schema lab sheet.',
      subjectId: 'sub-dbms',
      dueDate: addDaysISO(today, 2),
      priority: 'High',
      status: 'Pending',
      createdAt: nowISO,
    },
    {
      id: 'task-5',
      title: 'CPU Scheduling numericals worksheet',
      description: 'Compute average turnaround and waiting times for Round Robin and SRTF.',
      subjectId: 'sub-os',
      dueDate: addDaysISO(today, 3),
      priority: 'Medium',
      status: 'In Progress',
      createdAt: nowISO,
    },
    {
      id: 'task-6',
      title: 'Operating Systems Mid-Sem Examination',
      description: 'Chapters 1–4: Processes, Threads, CPU Scheduling, and Synchronization.',
      subjectId: 'sub-os',
      dueDate: addDaysISO(today, 6),
      priority: 'High',
      status: 'Pending',
      createdAt: nowISO,
    },
    {
      id: 'task-7',
      title: 'Implement binary search tree in JavaScript',
      description: 'Add insert, delete, search, BFS, and DFS traversal methods with unit checks.',
      subjectId: 'sub-dsa',
      dueDate: addDaysISO(today, -1),
      priority: 'Medium',
      status: 'Completed',
      createdAt: nowISO,
    },
    {
      id: 'task-8',
      title: 'Build responsive dashboard grid with Tailwind',
      description: 'Ensure mobile drawer navigation and chart resizing work at 375px and 1440px.',
      subjectId: 'sub-web',
      dueDate: addDaysISO(today, -2),
      priority: 'Low',
      status: 'Completed',
      createdAt: nowISO,
    },
    {
      id: 'task-9',
      title: 'Graph theory proof exercises (Set B)',
      description: 'Prove Eulerian circuit necessary conditions and chromatic bounds.',
      subjectId: 'sub-math',
      dueDate: addDaysISO(today, 4),
      priority: 'Medium',
      status: 'Pending',
      createdAt: nowISO,
    },
    {
      id: 'task-10',
      title: 'TCP 3-way handshake & congestion notes',
      description: 'Summarize Slow Start, Congestion Avoidance, and Fast Recovery phases.',
      subjectId: 'sub-cn',
      dueDate: addDaysISO(today, 5),
      priority: 'Low',
      status: 'Pending',
      createdAt: nowISO,
    },
    {
      id: 'task-11',
      title: 'Master Theorem practice set',
      description: 'Solve 10 recurrence relations using Master Theorem and recursion trees.',
      subjectId: 'sub-math',
      dueDate: addDaysISO(today, -3),
      priority: 'Medium',
      status: 'Completed',
      createdAt: nowISO,
    },
    {
      id: 'task-12',
      title: 'React Router protected layout review',
      description: 'Compare nested Outlet patterns and URL search params for filters.',
      subjectId: 'sub-web',
      dueDate: addDaysISO(today, 8),
      priority: 'Low',
      status: 'Completed',
      createdAt: nowISO,
    },
    {
      id: 'task-13',
      title: 'Subnetting & CIDR block practice',
      description: 'Calculate host ranges, network IDs, and broadcast addresses for 6 subnets.',
      subjectId: 'sub-cn',
      dueDate: addDaysISO(today, -1),
      priority: 'High',
      status: 'Completed',
      createdAt: nowISO,
    },
    {
      id: 'task-14',
      title: 'Discrete Math Quiz Preparation',
      description: 'Review pigeonhole principle, generating functions, and Bayes theorem.',
      subjectId: 'sub-math',
      dueDate: addDaysISO(today, 10),
      priority: 'High',
      status: 'Pending',
      createdAt: nowISO,
    },
  ];

  const studySessions = [
    {
      id: 'ses-1',
      subjectId: 'sub-dsa',
      date: today,
      startTime: '09:00',
      endTime: '11:00',
      description: 'Dynamic programming memoization & tabulation patterns.',
      completed: true,
    },
    {
      id: 'ses-2',
      subjectId: 'sub-web',
      date: today,
      startTime: '14:00',
      endTime: '16:00',
      description: 'Polish responsive charts and dark mode color contrast.',
      completed: false,
    },
    {
      id: 'ses-3',
      subjectId: 'sub-os',
      date: addDaysISO(today, -1),
      startTime: '10:00',
      endTime: '12:30',
      description: 'Process synchronization, mutex locks, and semaphores.',
      completed: true,
    },
    {
      id: 'ses-4',
      subjectId: 'sub-dbms',
      date: addDaysISO(today, -1),
      startTime: '15:00',
      endTime: '17:00',
      description: 'Practice B-Tree indexing and query execution plans.',
      completed: true,
    },
    {
      id: 'ses-5',
      subjectId: 'sub-dsa',
      date: addDaysISO(today, -2),
      startTime: '09:30',
      endTime: '12:00',
      description: 'Dijkstra, Bellman-Ford, and topological sort problems.',
      completed: true,
    },
    {
      id: 'ses-6',
      subjectId: 'sub-cn',
      date: addDaysISO(today, -2),
      startTime: '16:00',
      endTime: '17:30',
      description: 'CIDR subnetting and DNS lookup walkthrough.',
      completed: true,
    },
    {
      id: 'ses-7',
      subjectId: 'sub-math',
      date: addDaysISO(today, -3),
      startTime: '11:00',
      endTime: '13:00',
      description: 'Recurrence relations and induction proofs.',
      completed: true,
    },
    {
      id: 'ses-8',
      subjectId: 'sub-web',
      date: addDaysISO(today, -4),
      startTime: '14:00',
      endTime: '17:00',
      description: 'Custom React hooks, context optimization, and LocalStorage persistence.',
      completed: true,
    },
    {
      id: 'ses-9',
      subjectId: 'sub-dbms',
      date: addDaysISO(today, -5),
      startTime: '10:00',
      endTime: '12:00',
      description: 'ACID properties, isolation levels, and serializability.',
      completed: true,
    },
    {
      id: 'ses-10',
      subjectId: 'sub-os',
      date: addDaysISO(today, 1),
      startTime: '09:00',
      endTime: '11:30',
      description: 'Deadlock avoidance and Banker’s algorithm practice.',
      completed: false,
    },
    {
      id: 'ses-11',
      subjectId: 'sub-math',
      date: addDaysISO(today, 2),
      startTime: '15:00',
      endTime: '17:00',
      description: 'Graph coloring and spanning tree theorem revision.',
      completed: false,
    },
    {
      id: 'ses-12',
      subjectId: 'sub-dsa',
      date: prevMonth1,
      startTime: '10:00',
      endTime: '14:00',
      description: 'Heaps, tries, and segment tree deep dive.',
      completed: true,
    },
    {
      id: 'ses-13',
      subjectId: 'sub-web',
      date: prevMonth1,
      startTime: '15:00',
      endTime: '18:30',
      description: 'JavaScript async/await, event loop, and Fetch API.',
      completed: true,
    },
    {
      id: 'ses-14',
      subjectId: 'sub-os',
      date: prevMonth2,
      startTime: '09:00',
      endTime: '13:00',
      description: 'Virtual memory, paging, and TLB hit ratio exercises.',
      completed: true,
    },
    {
      id: 'ses-15',
      subjectId: 'sub-dbms',
      date: prevMonth2,
      startTime: '14:00',
      endTime: '16:30',
      description: 'ER-to-relational schema mapping practice.',
      completed: true,
    },
    {
      id: 'ses-16',
      subjectId: 'sub-cn',
      date: prevMonth3,
      startTime: '11:00',
      endTime: '14:00',
      description: 'HTTP/2 multiplexing and TLS handshake fundamentals.',
      completed: true,
    },
  ];

  const notes = [
    {
      id: 'note-1',
      title: 'Dynamic Programming Cheat Sheet',
      content:
        '1. Identify optimal substructure & overlapping subproblems.\n2. Define the state clearly (e.g., dp[i][j]).\n3. Write the recurrence transition.\n4. Set base cases carefully.\n5. Decide top-down memoization vs bottom-up tabulation.\n6. Check space optimization (rolling array 1D instead of 2D).',
      category: 'Exam Prep',
      pinned: true,
      createdAt: addDaysISO(today, -2),
      updatedAt: today,
    },
    {
      id: 'note-2',
      title: 'SQL Normalization Quick Rules',
      content:
        '• 1NF: Atomic column values, no repeating groups.\n• 2NF: 1NF + no partial dependency on part of a composite candidate key.\n• 3NF: 2NF + no transitive dependency (non-key → non-key).\n• BCNF: For every non-trivial FD X → Y, X must be a superkey.',
      category: 'Summary',
      pinned: true,
      createdAt: addDaysISO(today, -4),
      updatedAt: addDaysISO(today, -1),
    },
    {
      id: 'note-3',
      title: 'React Performance Optimization',
      content:
        '• Memoize derived calculations with useMemo when datasets grow.\n• Stabilize callbacks passed to memoized children with useCallback.\n• Keep state as local as possible to minimize unnecessary re-renders.\n• Use stable, unique keys in lists — never array indices for mutable lists.',
      category: 'Project',
      pinned: false,
      createdAt: addDaysISO(today, -5),
      updatedAt: addDaysISO(today, -3),
    },
    {
      id: 'note-4',
      title: 'OS Deadlock — 4 Coffman Conditions',
      content:
        'A deadlock can only occur if all four hold simultaneously:\n1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait\n\nBreaking any single condition prevents deadlock entirely.',
      category: 'Lecture',
      pinned: false,
      createdAt: addDaysISO(today, -6),
      updatedAt: addDaysISO(today, -6),
    },
    {
      id: 'note-5',
      title: 'Big-O Time Complexity Reference',
      content:
        'O(1) – HashMap lookup\nO(log n) – Binary search\nO(n) – Linear scan / Two pointers\nO(n log n) – Merge sort / Quick sort avg\nO(n²) – Nested loops\nO(2^n) – Subsets / Recursion without memo',
      category: 'Reference',
      pinned: true,
      createdAt: addDaysISO(today, -9),
      updatedAt: addDaysISO(today, -7),
    },
    {
      id: 'note-6',
      title: 'Computer Networks Exam Formulas',
      content:
        '• Transmission delay = L / R\n• Propagation delay = d / s\n• RTT utilization (Stop-and-Wait) = 1 / (1 + 2a)\n• Shannon capacity = B * log2(1 + SNR)\n• Usable IPv4 hosts in /n = 2^(32 - n) - 2',
      category: 'Exam Prep',
      pinned: false,
      createdAt: addDaysISO(today, -10),
      updatedAt: addDaysISO(today, -5),
    },
  ];

  const timetable = [
    {
      id: 'tt-1',
      subjectId: 'sub-dsa',
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      description: 'Lecture – Room CS-204',
    },
    {
      id: 'tt-2',
      subjectId: 'sub-dbms',
      day: 'Monday',
      startTime: '11:00',
      endTime: '12:30',
      description: 'SQL Lab – Lab 3',
    },
    {
      id: 'tt-3',
      subjectId: 'sub-web',
      day: 'Tuesday',
      startTime: '10:00',
      endTime: '11:30',
      description: 'Frontend Workshop',
    },
    {
      id: 'tt-4',
      subjectId: 'sub-os',
      day: 'Tuesday',
      startTime: '14:00',
      endTime: '15:30',
      description: 'OS Lecture – Hall B',
    },
    {
      id: 'tt-5',
      subjectId: 'sub-math',
      day: 'Wednesday',
      startTime: '09:30',
      endTime: '11:00',
      description: 'Discrete Math Tutorial',
    },
    {
      id: 'tt-6',
      subjectId: 'sub-cn',
      day: 'Wednesday',
      startTime: '13:30',
      endTime: '15:00',
      description: 'Networking Lab – Room Net-1',
    },
    {
      id: 'tt-7',
      subjectId: 'sub-dsa',
      day: 'Thursday',
      startTime: '10:00',
      endTime: '12:00',
      description: 'Problem Solving Session',
    },
    {
      id: 'tt-8',
      subjectId: 'sub-web',
      day: 'Friday',
      startTime: '09:00',
      endTime: '10:30',
      description: 'Portfolio Project Sprint',
    },
    {
      id: 'tt-9',
      subjectId: 'sub-os',
      day: 'Friday',
      startTime: '14:00',
      endTime: '15:30',
      description: 'OS Revision & Past Papers',
    },
    {
      id: 'tt-10',
      subjectId: 'sub-dbms',
      day: 'Saturday',
      startTime: '10:30',
      endTime: '12:30',
      description: 'Weekly Mock Quiz Review',
    },
  ];

  const settings = {
    profile: {
      name: 'Yash Patel',
      email: 'yash.patel@university.edu',
      major: 'B.Tech Computer Science',
      semester: '6th Semester',
      dailyGoalHours: 4,
      bio: 'Aspiring full-stack developer preparing for internships and semester exams.',
    },
    theme: 'light',
    notifications: {
      dueTodayAlerts: true,
      overdueAlerts: true,
      upcomingDeadlines: true,
      sessionReminders: true,
    },
    demoDataLoaded: true,
  };

  return { subjects, tasks, studySessions, notes, timetable, settings };
}

export function createEmptyData() {
  return {
    subjects: [],
    tasks: [],
    studySessions: [],
    notes: [],
    timetable: [],
    settings: {
      profile: {
        name: 'Student',
        email: '',
        major: 'Computer Science',
        semester: '1st Semester',
        dailyGoalHours: 4,
        bio: '',
      },
      theme: 'light',
      notifications: {
        dueTodayAlerts: true,
        overdueAlerts: true,
        upcomingDeadlines: true,
        sessionReminders: true,
      },
      demoDataLoaded: false,
    },
  };
}
