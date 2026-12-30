# StudyMate – Student Study Planner

**StudyMate** is a modern, full-featured student productivity web application designed to help college students plan coursework, track assignments, schedule focused study sessions, organize notes, manage a weekly timetable, and visualize academic progress—all persisted cleanly in `LocalStorage` with zero paid APIs or backend setup required.

Built as a portfolio-ready SaaS dashboard using **React**, **Vite**, **Tailwind CSS**, **React Router**, **Lucide React**, and **Recharts**.

---

## Features

### 1. Interactive Dashboard
- Personalized greeting with active study streak indicator
- Real-time KPI summary cards: Total Tasks, Completed, Pending, Total Subjects, Study Hours, and Completion Percentage
- **Today's Tasks** checklist with instant completion toggling
- **Upcoming Deadlines** panel sorted by due date
- **Weekly Study Activity** stacked bar chart (Recharts) comparing completed vs. planned hours
- **Subject Progress** bars dynamically calculated from linked tasks and study sessions
- **Quick Actions** modals for adding a Task, Subject, Note, or Study Session without leaving the dashboard

### 2. Task Management (`My Tasks`)
- Full CRUD: Create, edit, delete (with confirmation dialog), and toggle completion status
- Fields: Title, description, subject, due date, priority (`Low`, `Medium`, `High`), and status (`Pending`, `In Progress`, `Completed`)
- Filter pills with live counts: **All Tasks**, **Today**, **Upcoming**, **Completed**, **Pending**, **High Priority**
- Subject dropdown filter, live search, and multi-criteria sorting (due date, priority, title, recently added)

### 3. Study Planner
- Daily and Weekly schedule views with date navigation and jump-to-date picker
- Schedule, edit, delete, and mark study sessions as completed
- Automatic time-range validation (prevents end time earlier than or equal to start time)
- Real-time calculation of day, week, and all-time planned vs. completed study hours

### 4. Subject Management
- Add, edit, and delete subjects with custom accent color swatches, descriptions, and target study hours
- Displays live task counts, completed tasks, logged study hours, and combined progress percentage
- Smart deletion warning when tasks, sessions, or timetable slots are linked to a subject—choose to **reassign** them or **delete everything**

### 5. Notes Management
- Clean card-based notes workspace persisted in `LocalStorage`
- Create, edit, delete, search, filter by category, and **pin** important notes to the top
- Displays creation date and category badges

### 6. Weekly Timetable
- Color-coded **Monday–Sunday** weekly grid highlighting the current day
- Add, edit, and delete recurring lectures, labs, and self-study slots
- Automatic subject color legend and time-range validation

### 7. Progress Analytics
- 100% live charts powered by **Recharts** (no hardcoded stats):
  - Assignment status breakdown (donut chart)
  - Weekly study hours (bar chart)
  - Monthly study hours over the last 6 months (bar chart)
  - Daily study activity over the last 14 days (area chart)
  - Subject-wise progress comparison (horizontal bar chart + metrics table)
- Study streak and 30-day consistency score

### 8. Settings & Data Management
- Profile editor (display name, email, major, semester, daily study goal, bio)
- Persistent **Light / Dark mode** toggle
- Notification preferences (due today, overdue, upcoming high-priority deadlines, session reminders)
- **JSON Export & Import** with strict schema validation and preview confirmation
- **Load Demo Data**, **Clear Demo Data**, and **Reset All Data** controls with confirmation dialogs

### Additional UX Polish
- Collapsible dark navy/indigo desktop sidebar + responsive mobile drawer navigation
- Global search dropdown in the top navigation bar across tasks, subjects, notes, and sessions
- Dynamic notification bell with dismissible reminders
- Toast feedback notifications, accessible modals (`Escape` to close), attractive empty states, and graceful corrupted-storage recovery

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 (functional components & hooks) |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 (with class-based dark mode) |
| Routing | React Router DOM v6 |
| Icons | Lucide React |
| Charts | Recharts |
| Persistence | Browser `LocalStorage` (with JSON schema validation) |

---

## Screenshots

> Add your screenshots to a `screenshots/` folder and replace the placeholders below before publishing to GitHub.

| Dashboard (Light) | Dashboard (Dark) |
| --- | --- |
| `![Dashboard Light](screenshots/dashboard-light.png)` | `![Dashboard Dark](screenshots/dashboard-dark.png)` |

| Study Planner | Progress Analytics |
| --- | --- |
| `![Study Planner](screenshots/planner.png)` | `![Progress Analytics](screenshots/progress.png)` |

---

## Project Structure

```text
src/
├── components/
│   ├── ConfirmDialog.jsx
│   ├── EmptyState.jsx
│   ├── Modal.jsx
│   ├── Navbar.jsx
│   ├── NoteFormModal.jsx
│   ├── SessionFormModal.jsx
│   ├── Sidebar.jsx
│   ├── StatCard.jsx
│   ├── SubjectCard.jsx
│   ├── SubjectFormModal.jsx
│   ├── TaskCard.jsx
│   ├── TaskFormModal.jsx
│   └── Toast.jsx
├── context/
│   └── AppContext.jsx
├── hooks/
│   └── useLocalStorage.js
├── layouts/
│   └── DashboardLayout.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── Notes.jsx
│   ├── Planner.jsx
│   ├── Progress.jsx
│   ├── Settings.jsx
│   ├── Subjects.jsx
│   ├── Tasks.jsx
│   └── Timetable.jsx
├── utils/
│   ├── calculations.js
│   ├── dateUtils.js
│   ├── seedData.js
│   └── storage.js
├── App.jsx
├── index.css
└── main.jsx
```

---

## Getting Started (Local Installation)

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ and `npm`

### Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Open the URL shown in your terminal (default: http://localhost:5173)
```

### Production Build

```bash
# Create optimized production bundle in dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## GitHub Setup Instructions

```bash
# Initialize git repository
git init

# Add all project files
git add .

# Create initial commit
git commit -m "feat: initial release of StudyMate Student Study Planner"

# Set default branch to main
git branch -M main

# Add your GitHub remote repository URL
git remote add origin https://github.com/<your-username>/studymate.git

# Push to GitHub
git push -u origin main
```

---

## Data Privacy & Persistence

All user data (subjects, tasks, study sessions, notes, timetable entries, and settings) is stored strictly inside your browser's `LocalStorage` under the key `studymate_app_data_v1`. No external servers or tracking are used. You can export a full `.json` backup at any time from **Settings**.

---

## License

This project is open source and available for portfolio and educational use under the MIT License.
