# NeuroFlow — Intelligent Productivity & Career OS

<div align="center">

![NeuroFlow](https://img.shields.io/badge/NeuroFlow-v1.0.0-6366f1?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTEyIDJMMiA3bDEwIDUgMTAtNS0xMC01eiIvPjxwYXRoIGQ9Ik0yIDE3bDEwIDUgMTAtNSIvPjxwYXRoIGQ9Ik0yIDEybDEwIDUgMTAtNSIvPjwvc3ZnPg==)

**An AI-powered personal productivity, career development, and learning platform**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-Sequelize-003B57?style=flat-square&logo=sqlite)](https://sequelize.org/)

</div>

---

## 🧠 Overview

NeuroFlow is a production-grade intelligent operating system for personal productivity, skill development, and career growth. It combines task management, habit tracking, AI-powered insights, gamification, and social features into a unified platform.

### Key Features

- **🎯 Smart Dashboard** — Real-time stats, AI insights, productivity charts, activity feed
- **🤖 AI Productivity Engine** — Task prioritization, burnout detection, habit prediction, learning path generation, resume optimization
- **📋 Advanced Task Management** — Priority levels, categories, energy matching, AI scoring, search & filtering
- **🔥 Habit Tracker** — Daily/weekly/monthly habits, streaks, visual heatmap, AI completion predictions
- **📚 Skill & Career Builder** — Skill tracking, AI-generated learning paths, step-by-step roadmaps
- **🏆 Gamification System** — XP, levels (exponential curve), achievements, streaks, leaderboards
- **👥 Social Layer** — Connections, collab rooms, skill-based matching
- **📊 Advanced Analytics** — Productivity trends, activity heatmap, XP growth charts, detailed breakdowns
- **🔐 Secure Auth** — JWT + refresh token rotation, rate limiting, input validation
- **🎨 Modern UI** — Glassmorphism design, dark/light themes, Framer Motion animations, responsive

---

## 🏗️ Architecture

```
NeuroFlow/
├── client/                    # React 18 Frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── common/        # LoadingScreen, shared components
│       │   └── layout/        # MainLayout, Sidebar, Header
│       ├── context/           # AuthContext, ThemeContext
│       ├── pages/             # All page components
│       ├── services/          # API client with interceptors
│       ├── styles/            # Global CSS design system
│       ├── App.js             # Router & route definitions
│       └── index.js           # Entry point
│
├── server/                    # Node.js/Express Backend
│   ├── scripts/
│   │   ├── initDb.js          # Database initialization
│   │   └── seedDb.js          # Seed achievements & skills
│   └── src/
│       ├── ai/                # AI Engine algorithms
│       │   ├── TaskPrioritizer.js
│       │   ├── BurnoutDetector.js
│       │   ├── HabitPredictor.js
│       │   ├── LearningPathGenerator.js
│       │   └── ResumeOptimizer.js
│       ├── middleware/        # Auth, validation, error handling
│       ├── models/            # 15 Sequelize models
│       ├── routes/            # 10 API route modules
│       ├── utils/             # Logger
│       └── index.js           # Express server entry
│
├── .env.example               # Environment template
├── .gitignore
├── package.json               # Root workspace config
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x

### Installation

```bash
# 1. Clone the repository
cd NeuroFlow

# 2. Install all dependencies (server + client)
npm run install:all

# 3. Set up environment
cp .env.example .env
# Edit .env with your JWT secret

# 4. Initialize database & seed data
npm run db:init
npm run db:seed

# 5. Start development servers
npm run dev
```

The app will be available at:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

### Available Scripts

| Command               | Description                     |
| --------------------- | ------------------------------- |
| `npm run dev`         | Start both servers concurrently |
| `npm run server`      | Start backend only              |
| `npm run client`      | Start frontend only             |
| `npm run db:init`     | Initialize database tables      |
| `npm run db:seed`     | Seed achievements & skills      |
| `npm run install:all` | Install server + client deps    |

---

## 🔌 API Reference

### Authentication

| Method | Endpoint             | Description              |
| ------ | -------------------- | ------------------------ |
| POST   | `/api/auth/register` | Create account           |
| POST   | `/api/auth/login`    | Login, get tokens        |
| POST   | `/api/auth/refresh`  | Refresh access token     |
| POST   | `/api/auth/logout`   | Invalidate refresh token |
| GET    | `/api/auth/me`       | Get current user         |

### Tasks

| Method | Endpoint                   | Description                       |
| ------ | -------------------------- | --------------------------------- |
| GET    | `/api/tasks`               | List tasks (filter, search, sort) |
| POST   | `/api/tasks`               | Create task                       |
| PUT    | `/api/tasks/:id`           | Update task                       |
| DELETE | `/api/tasks/:id`           | Delete task                       |
| GET    | `/api/tasks/stats/summary` | Task statistics                   |

### Habits

| Method | Endpoint                  | Description           |
| ------ | ------------------------- | --------------------- |
| GET    | `/api/habits`             | List habits with logs |
| POST   | `/api/habits`             | Create habit          |
| POST   | `/api/habits/:id/log`     | Log daily completion  |
| GET    | `/api/habits/:id/heatmap` | Activity heatmap data |

### Skills & Learning

| Method | Endpoint                              | Description          |
| ------ | ------------------------------------- | -------------------- |
| GET    | `/api/skills`                         | List all skills      |
| POST   | `/api/skills/user`                    | Add skill to profile |
| PUT    | `/api/skills/user/:skillId`           | Update proficiency   |
| GET    | `/api/skills/paths/me`                | Get learning paths   |
| PUT    | `/api/skills/paths/:id/steps/:stepId` | Complete step        |

### AI Engine

| Method | Endpoint                    | Description                  |
| ------ | --------------------------- | ---------------------------- |
| POST   | `/api/ai/prioritize`        | AI task prioritization       |
| GET    | `/api/ai/burnout-check`     | Burnout risk analysis        |
| GET    | `/api/ai/habit-predictions` | Habit completion probability |
| POST   | `/api/ai/learning-path`     | Generate learning path       |
| GET    | `/api/ai/resume`            | AI resume builder            |
| GET    | `/api/ai/insights`          | Combined AI insights         |

### Social

| Method | Endpoint                     | Description        |
| ------ | ---------------------------- | ------------------ |
| GET    | `/api/social/connections`    | List connections   |
| GET    | `/api/social/skill-matches`  | Find skill matches |
| POST   | `/api/social/rooms`          | Create collab room |
| POST   | `/api/social/rooms/:id/join` | Join room          |

### Leaderboard & Analytics

| Method | Endpoint                   | Description            |
| ------ | -------------------------- | ---------------------- |
| GET    | `/api/leaderboard`         | Multi-type leaderboard |
| GET    | `/api/analytics/dashboard` | Dashboard aggregation  |
| GET    | `/api/analytics/heatmap`   | Activity heatmap       |
| GET    | `/api/analytics/growth`    | Growth metrics         |

---

## 🤖 AI Engine Details

### Task Prioritizer

Weighted multi-factor scoring algorithm:

- **Deadline Urgency** (30%) — Exponential curve as deadline approaches
- **Priority Level** (25%) — Critical > High > Medium > Low
- **Staleness** (15%) — Older unfinished tasks score higher
- **Energy Match** (15%) — Matches task energy to user's current level
- **Effort Fit** (15%) — Prefers tasks fitting available time

### Burnout Detector

7-signal analysis over a 14-day window:

- Overwork detection (tasks > 8/day)
- Declining habit completion rate
- Productivity score drops
- Insufficient rest days
- Late-night activity patterns
- Mood decline tracking
- Overdue task accumulation

### Habit Predictor

5-factor probability model for daily completion:

- Historical completion rate (35%)
- Day-of-week patterns (20%)
- Streak momentum (15%)
- Recent consistency (20%)
- Recency factor (10%)

---

## 🎮 Gamification System

### XP Rewards

- Complete a task: **25 XP**
- Create a task: **10 XP**
- Log a habit: **15 XP** (+ streak bonuses)
- Complete learning step: **20 XP**
- Claim achievement: **Varies** (50-500 XP)

### Level System

Exponential progression curve:

```
XP for level N = 100 × N²
Level 2: 400 XP | Level 5: 2,500 XP | Level 10: 10,000 XP
```

### Achievements

22 achievements across rarities:

- **Common:** First Task, First Habit, etc.
- **Uncommon:** Streak milestones, skill milestones
- **Rare:** Extended streaks, multiple skills
- **Epic:** High levels, long streaks
- **Legendary:** Hidden achievements

---

## 🎨 Design System

- **Glassmorphism** with frosted glass effects
- **Dark/Light themes** with CSS custom properties
- **Framer Motion** animations throughout
- **Chart.js** for data visualization
- **Mobile-first** responsive design
- **Accessibility** focused

---

## 🔒 Security

- JWT access tokens (15min expiry)
- Refresh token rotation (7-day expiry)
- bcrypt password hashing (12 rounds)
- Rate limiting (100 req/15min)
- Helmet security headers
- CORS configuration
- Input validation & sanitization
- SQL injection prevention via Sequelize ORM

---

## 🛠️ Tech Stack

| Layer    | Technology                                        |
| -------- | ------------------------------------------------- |
| Frontend | React 18, React Router 6, Framer Motion, Chart.js |
| Backend  | Node.js, Express 4, Sequelize ORM                 |
| Database | SQLite (dev) / PostgreSQL (prod-ready)            |
| Auth     | JWT, bcryptjs, refresh token rotation             |
| Styling  | CSS Custom Properties, Glassmorphism              |
| Icons    | React Icons (Feather)                             |
| State    | React Context API                                 |

---

## 📄 License

MIT License — Built with ❤️ by NeuroFlow Team
