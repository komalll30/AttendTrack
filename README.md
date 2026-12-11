# AttendTrack — Student Attendance Tracker

AttendTrack is a responsive, dark-themed student attendance tracking web application built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS**. It helps students monitor subject-wise and overall attendance against the 75% minimum requirement, calculate exact recovery classes needed, simulate future attendance scenarios, and store all records locally in the browser with zero external servers or API keys.

## Features

- **Overview Dashboard**: Displays overall attendance percentage, total classes conducted, attended classes, and missed classes with a 75% threshold progress bar.
- **Subject Management**: Add subjects with a subject name, optional course code, total classes, and attended classes.
- **Quick & Detailed Class Marking**: Mark individual classes as **Present** or **Absent** directly from any subject card, or log dated class sessions with optional topic notes.
- **Automatic Percentage & Threshold Indicators**: Calculates subject-wise and overall percentages in real time, highlighting **75% or above** in green and **below 75%** in red.
- **75% Warning Alerts & Recovery Calculator**: Automatically flags subjects under 75% and computes the exact number of consecutive classes a student must attend to reach 75% (as well as how many classes can safely be missed when already above 75%).
- **Interactive Analytics & What-If Simulator**: Includes a subject-wise comparison bar chart, overall distribution ring chart, and a What-If simulator to test upcoming attendance scenarios.
- **Search, Filter & Sort**: Search subjects or attendance logs by name, code, date, or note; filter by status (`All`, `75%+`, `Below 75%`, `Present`, `Absent`); and sort subjects by percentage, name, or class count.
- **Persistent Local Storage**: Automatically saves all subjects and attendance logs in `localStorage` (`attendtrack_state_v1`) so data persists across page reloads.

## CRUD Operations

AttendTrack implements complete Create, Read, Update, and Delete workflows for both **Subjects** and **Attendance Records**:

- **Create**:
  - Click **Add Subject** to create a new subject with validated class counts.
  - Click **Present** / **Absent** on a subject card or **Log Class** in the header/log view to create an individual dated attendance record.
- **Read**:
  - View aggregate statistics, warning banners, charts, and subject cards in **Overview** and **Subjects**.
  - Browse chronological class entries in **Attendance Log**.
- **Update**:
  - Edit any subject's name, course code, total classes, or attended classes.
  - Edit any attendance record's subject, date, status (`Present` / `Absent`), or notes—automatically syncing the affected subject's counts.
- **Delete**:
  - Delete any subject (along with its linked logs) or any individual attendance record via a confirmation dialog that keeps subject counts accurate.

## 75% Recovery Formula

For a subject with $A$ attended classes out of $T$ total classes:

- **Classes needed to reach 75% (when $4A < 3T$)**:
  $$x = 3T - 4A$$
- **Consecutive classes that can be missed safely (when $4A \ge 3T$)**:
  $$y = \left\lfloor \frac{4A - 3T}{3} \right\rfloor$$

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React** icons
- **Browser `localStorage`** (no backend, database, or API keys required)

## Project Structure

```text
├── index.html
├── package.json
├── src/
│   ├── components/
│   │   ├── AttendanceCharts.tsx
│   │   ├── AttendanceLogView.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── RecordModal.tsx
│   │   ├── RecoveryPlanner.tsx
│   │   ├── StatsCards.tsx
│   │   ├── SubjectCard.tsx
│   │   ├── SubjectList.tsx
│   │   ├── SubjectModal.tsx
│   │   └── WarningBanner.tsx
│   ├── data/
│   │   └── seedData.ts
│   ├── hooks/
│   │   └── useAttendanceStore.ts
│   ├── types/
│   │   └── attendance.ts
│   ├── utils/
│   │   └── attendanceMath.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
└── README.md
```

## Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd attendtrack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Type-check and build for production**
   ```bash
   npm run lint
   npm run build
   ```
