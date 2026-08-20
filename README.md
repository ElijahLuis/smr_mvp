# SMR MVP – School Nurse Student Record Database

A local‑first, React‑based clinical dashboard for the school nurse at A.N. Pritzker Elementary (Chicago Public Schools).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Zustand |
| Backend | Node.js + Express |
| Database | SQLite (via `better-sqlite3`) |

## Quick Start

```bash
# 1. Install all dependencies
npm install          # root (concurrently)
cd backend && npm install
cd ../frontend && npm install
cd ..

# 2. Start both servers
npm run dev
```

- **Frontend** → http://localhost:5173  
- **Backend API** → http://localhost:3001/api

## Features

### Dashboard (single screen, no navigation)
- **Top Bar** – search students, quick-add student/document, alert badge
- **Left Column** – student list with color-coded status dots (🟢 fine / 🟡 needs review / 🔴 urgent), grade/condition/flag filters
- **Center Panel** – selected student overview with tabs:
  - Meds, Action Plans/Orders, Documents, Notes, Alerts & Flags, Emergency Contacts, Visit History, Patterns
- **Right Column** – daily workflow: meds due, diabetes checks, follow-ups, rechecks, intake queue, expiring orders, today's encounter log

### Data Model
- **Students** – identifiers, contacts, health conditions, flags
- **Medications** – name, dose, route, schedule, log flag, start/end dates
- **Action Plans / Orders** – asthma plan, allergy plan, seizure plan, diabetes plan, medication authorization, etc. with signature tracking and expiry
- **Notes** – timestamped clinical notes
- **Encounters** – visit log with reason, outcome, recheck flag
- **Documents** – intake queue with status lifecycle (unreviewed → reviewed → attached → archived)

### Daily Workflow (computed, not stored)
Dynamically generated from student data each request:
- Meds due today
- Diabetes check students
- Students flagged for follow-up
- Forms waiting review
- Orders expiring within 30 days
- Today's encounter log
- Rechecks needed

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/students` | List all students (with sub-tables) |
| GET | `/api/students/:id` | Get student detail |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET/POST | `/api/students/:id/notes` | Notes for student |
| GET/POST | `/api/students/:id/encounters` | Encounters for student |
| GET/POST/PUT/DELETE | `/api/documents` | Document intake queue |
| GET | `/api/daily-workflow` | Computed daily workflow |

## Guiding Principles

- Clinical relevance only – no academic or administrative fields
- Zero administrative noise
- One screen, no navigation
- Local-first, simple, durable
- Everything optional except core clinical data
