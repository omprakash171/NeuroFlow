# NeuroFlow — Complete Setup & Run Guide

> Step-by-step procedure to get the entire NeuroFlow project running on your local machine **without any failures**.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Clone / Open the Project](#2-clone--open-the-project)
3. [Environment Variables](#3-environment-variables)
4. [Install Dependencies](#4-install-dependencies)
5. [Initialize the Database](#5-initialize-the-database)
6. [Seed the Database](#6-seed-the-database)
7. [Start the Application](#7-start-the-application)
8. [Verify Everything Works](#8-verify-everything-works)
9. [Troubleshooting](#9-troubleshooting)
10. [Available Scripts Reference](#10-available-scripts-reference)
11. [Project URLs & Ports](#11-project-urls--ports)
12. [Production Build](#12-production-build)

---

## 1. Prerequisites

Make sure the following are installed on your system **before** proceeding:

| Tool        | Minimum Version | How to Check     | Download Link                              |
| ----------- | --------------- | ---------------- | ------------------------------------------ |
| **Node.js** | 18.x or higher  | `node --version` | [https://nodejs.org](https://nodejs.org)   |
| **npm**     | 9.x or higher   | `npm --version`  | Comes bundled with Node.js                 |
| **Git**     | Any recent      | `git --version`  | [https://git-scm.com](https://git-scm.com) |

### Verify Prerequisites

Open a terminal (PowerShell / CMD / Git Bash) and run:

```bash
node --version
# Expected: v18.x.x or higher (e.g. v20.10.0)

npm --version
# Expected: 9.x.x or higher (e.g. 10.2.0)
```

> **If Node.js is below v18:** Download the latest LTS version from [nodejs.org](https://nodejs.org) and reinstall. This is critical — the project will not work on older versions.

---

## 2. Clone / Open the Project

If you already have the project folder, skip to Step 3.

```bash
# Clone the repo (replace with your actual repo URL)
git clone <your-repo-url> NeuroFlow
cd NeuroFlow
```

Or simply open the `NeuroFlow` folder in VS Code:

```
File → Open Folder → Select the NeuroFlow directory
```

---

## 3. Environment Variables

The project requires a `.env` file in the **root** directory (`NeuroFlow/.env`).

### Step 3a: Create the `.env` file (if it doesn't already exist)

```bash
# From the NeuroFlow root directory:
cp .env.example .env
```

On **Windows CMD** (if `cp` doesn't work):

```cmd
copy .env.example .env
```

### Step 3b: Edit the `.env` file

Open `.env` and ensure these values are set. The defaults work for local development, but **you should change the secrets**:

```dotenv
# ─── Server ──────────────────────────────────────────────
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# ─── Database (SQLite — no external DB needed) ───────────
DB_DIALECT=sqlite
DB_STORAGE=./data/neuroflow.db

# ─── JWT (CHANGE THESE VALUES!) ──────────────────────────
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here_different
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# ─── Encryption ──────────────────────────────────────────
ENCRYPTION_KEY=neuroflow_enc_key_32chars_change!

# ─── AI Engine ────────────────────────────────────────────
AI_MODEL_THRESHOLD=0.75
BURNOUT_DETECTION_WINDOW_DAYS=14
HABIT_PREDICTION_LOOKBACK_DAYS=30

# ─── Rate Limiting ───────────────────────────────────────
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

> **Important:** The `JWT_SECRET` and `JWT_REFRESH_SECRET` must be set — the auth system won't work without them. Any random string of 20+ characters is fine for local development.

---

## 4. Install Dependencies

From the **root** `NeuroFlow` directory, run:

```bash
npm install
```

This installs the root-level `concurrently` package. Then install server + client dependencies:

```bash
npm run install:all
```

This single command runs `npm install` inside both `server/` and `client/` folders.

### What gets installed

| Directory  | Key Packages                                                      |
| ---------- | ----------------------------------------------------------------- |
| **Root**   | `concurrently` (runs server + client simultaneously)              |
| **Server** | Express, Sequelize, SQLite3, JWT, bcryptjs, helmet, winston, etc. |
| **Client** | React 18, React Router, Axios, Chart.js, Framer Motion, etc.      |

### If `npm run install:all` fails

Run the installs separately to isolate the issue:

```bash
# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

> **Windows-specific note:** If `sqlite3` fails to install, you may need to install Windows Build Tools:
>
> ```bash
> npm install --global windows-build-tools
> ```
>
> Or install the [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) with the "Desktop development with C++" workload.

---

## 5. Initialize the Database

This creates all the database tables. Run from the **root** directory:

```bash
npm run db:init
```

### Expected Output

```
✅ Database connection established
✅ All tables created
🎉 Database initialized! Run `npm run db:seed` to add initial data.
```

> **What this does:** Creates a SQLite database file at `server/data/neuroflow.db` with all 15 tables (Users, Tasks, Habits, Skills, Achievements, etc.).

> **Warning:** This command uses `{ force: true }` which **drops and recreates** all tables. Only run it on a fresh setup or when you want to reset the database completely.

---

## 6. Seed the Database

This populates the database with initial achievements, skills, and other reference data:

```bash
npm run db:seed
```

### Expected Output

```
✅ Database connection established
✅ Seeded X achievements
✅ Seeded X skills
🎉 Database seeded successfully!
```

> **What this does:** Inserts predefined achievements (First Step, Taskmaster, On Fire, etc.) and skills into the database so the gamification and skill-tracking features work from the start.

---

## 7. Start the Application

### Option A: Start Both Servers Together (Recommended)

```bash
npm run dev
```

This uses `concurrently` to start **both** the backend API server and the React frontend simultaneously.

### Option B: Start Servers Separately (for debugging)

Open **two separate terminals**:

**Terminal 1 — Backend API:**

```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**

```bash
cd client
npm start
```

### Expected Startup Logs

**Backend (Terminal 1 or combined):**

```
[server] Database connection established
[server] Database synced
[server] NeuroFlow API running on port 5000
[server] Environment: development
```

**Frontend (Terminal 2 or combined):**

```
[client] Compiled successfully!
[client] You can now view neuroflow-client in the browser.
[client]   Local:  http://localhost:3000
```

---

## 8. Verify Everything Works

### Step 8a: Check the Backend API

Open your browser or use `curl`:

```
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "operational",
  "platform": "NeuroFlow",
  "version": "1.0.0",
  "timestamp": "2026-02-06T...",
  "uptime": 12.345
}
```

### Step 8b: Check the Frontend

Open your browser:

```
http://localhost:3000
```

You should see the NeuroFlow login/registration page.

### Step 8c: Create an Account

1. Click **Register** (or navigate to the registration page)
2. Fill in: username, email, password
3. Submit — you'll be logged in and redirected to the Dashboard
4. Explore: Tasks, Habits, Skills, AI Insights, Analytics, etc.

---

## 9. Troubleshooting

### Problem: `npm run install:all` fails on `sqlite3`

**Cause:** Missing native build tools for compiling the SQLite3 native addon.

**Fix (Windows):**

```bash
npm install --global windows-build-tools
```

Then re-run `npm run install:all`.

**Fix (macOS):**

```bash
xcode-select --install
```

**Fix (Linux/Ubuntu):**

```bash
sudo apt-get install build-essential python3
```

---

### Problem: `EADDRINUSE: port 5000 already in use`

**Cause:** Another process is using port 5000.

**Fix (Windows):**

```powershell
# Find the process
netstat -ano | findstr :5000

# Kill it (replace <PID> with the process ID)
taskkill /PID <PID> /F
```

**Fix (macOS/Linux):**

```bash
lsof -i :5000
kill -9 <PID>
```

Or change the port in `.env`:

```dotenv
PORT=5001
```

---

### Problem: `Error: Cannot find module '...'`

**Cause:** Dependencies not installed.

**Fix:** Re-run the install:

```bash
# From root directory
npm run install:all
```

---

### Problem: `JWT_SECRET is not defined` or Auth errors

**Cause:** Missing or misconfigured `.env` file.

**Fix:**

1. Make sure `.env` exists in the **root** directory (not inside `server/` or `client/`)
2. Make sure `JWT_SECRET` and `JWT_REFRESH_SECRET` have values
3. Restart the server after editing `.env`

---

### Problem: `SQLITE_ERROR: no such table`

**Cause:** Database not initialized.

**Fix:**

```bash
npm run db:init
npm run db:seed
```

---

### Problem: Frontend shows blank page or network errors

**Cause:** Backend not running, or proxy misconfigured.

**Fix:**

1. Ensure the backend is running on port 5000 (check terminal output)
2. The client `package.json` has `"proxy": "http://localhost:5000"` — make sure the backend port matches
3. If you changed `PORT` in `.env`, update the proxy in `client/package.json` to match

---

### Problem: `react-scripts: command not found`

**Cause:** Client dependencies not installed.

**Fix:**

```bash
cd client
npm install
cd ..
```

---

### Problem: Node.js version too old

**Cause:** Project requires Node.js >= 18.

**Fix:** Install the latest LTS version from [nodejs.org](https://nodejs.org).

---

## 10. Available Scripts Reference

Run all commands from the **root** `NeuroFlow` directory:

| Command               | What It Does                                            |
| --------------------- | ------------------------------------------------------- |
| `npm run install:all` | Install dependencies for both server and client         |
| `npm run dev`         | Start both backend + frontend in development mode       |
| `npm run dev:server`  | Start only the backend (with hot-reload via nodemon)    |
| `npm run dev:client`  | Start only the React frontend                           |
| `npm run db:init`     | Initialize (or reset) the database — creates all tables |
| `npm run db:seed`     | Seed the database with achievements, skills, etc.       |
| `npm run build`       | Build the React frontend for production                 |
| `npm start`           | Start the production server (serves built frontend)     |

---

## 11. Project URLs & Ports

| Service      | URL                              | Description              |
| ------------ | -------------------------------- | ------------------------ |
| Frontend     | http://localhost:3000            | React development server |
| Backend API  | http://localhost:5000            | Express API server       |
| Health Check | http://localhost:5000/api/health | API status endpoint      |

---

## 12. Production Build

To build and run the project for production:

```bash
# 1. Build the React frontend
npm run build

# 2. Set environment to production in .env
#    NODE_ENV=production

# 3. Start the production server
npm start
```

In production mode, the Express server serves the built React files from `client/build/` — everything runs on a single port (5000).

---

## Quick Start Summary (TL;DR)

```bash
# 1. Verify Node.js >= 18
node --version

# 2. Install everything
npm install
npm run install:all

# 3. Set up environment
cp .env.example .env
# Edit .env → set JWT_SECRET and JWT_REFRESH_SECRET

# 4. Initialize & seed database
npm run db:init
npm run db:seed

# 5. Launch!
npm run dev

# 6. Open http://localhost:3000 in your browser
```

---

_Document generated for NeuroFlow v1.0.0_
