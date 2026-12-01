# BugSense — Interactive Coding Mentor & Tryit Diagnostic Workbench

![Node.js](https://img.shields.io/badge/Node.js-HTTP%20Server-339933?logo=node.js&logoColor=white)
![Languages](https://img.shields.io/badge/Languages-15%20Supported-3b82f6)
![Execution](https://img.shields.io/badge/Sandbox-JS%20%26%20Python%20%2B%20Web%20Preview-f59e0b)
![Port](https://img.shields.io/badge/Port-3000-10b981)

**BugSense** (presented in the UI as **W3Schools AI — Tryit Editor & Interactive Tutorials**) is a 15-language interactive coding portal, live code execution sandbox, and deterministic static bug-diagnostic mentor built with vanilla web technologies and a lightweight Node.js backend.

---

## Key Features

- **15-Language Tutorial Portal**  
  Interactive chapter navigation across **HTML, CSS, JavaScript, Python, SQL, R, Java, C++, C, C#, TypeScript, MATLAB, Kotlin, Swift, and PHP**, with buggy starter labs in `CODE_TEMPLATES`.
- **Split-Pane Tryit Editor & Real/Simulated Execution (`POST /api/run`)**  
  - **Live Backend Execution**: Executes **JavaScript** (`node`) and **Python** (`python`) in `temp/` with a 5-second timeout and automatic temp-file cleanup. If a runtime binary isn't found on the host, the backend returns `{ fallbackToSimulation: true }` so the UI seamlessly falls back to client-side simulation.
  - **Web Preview**: Renders HTML/CSS markup inside a sandboxed `<iframe>`.
- **AI Code Advisor Drawer**  
  Runs pattern-matching AST-style diagnostics across all 15 languages (`runDiagnostics`) to surface:
  - **Syntax, Logic, and Performance Gauges**
  - **Smart Hints** & **Line-by-Line Explainer**
  - **Big-O Time & Space Complexity** estimation (loop nesting & recursion detection)
- **AI Debugging Labs & Developer Profile**  
  Filterable challenge labs (`All`, `Easy`, `Medium`, `Hard`) with XP progression (`Level 3`, `450 XP` baseline), error-category donut chart, debugging success rate, archived diagnostic logs, and a 5-axis skills radar.

---

## Tech Stack

| Component | Details |
| :--- | :--- |
| **Backend Server** | Native Node.js `http`, `fs`, `path`, `child_process` (`server.js`) |
| **Package Manifest** | `express ^4.19.2` listed in `package.json` |
| **Frontend** | Vanilla HTML5 (`index.html`), CSS3 (`index.css`), JavaScript (`app.js`) |
| **Verification** | Standalone Node diagnostic test suite (`tests.js`) |

---

## Repository Layout

```text
bugsense/
├── server.js                  # Node HTTP server (port 3000) + POST /api/run sandbox executor
├── index.html                 # 4-tab layout (Tutorials, Tryit Editor, AI Labs, My Profile)
├── app.js                     # Tutorial chapters, diagnostics engine, XP state & labs
├── index.css                  # W3-inspired editor & dashboard styling
├── tests.js                   # Diagnostic engine test script across 15 languages
├── temp/                      # Ephemeral execution directory for JS/Python runs
├── run.bat                    # Windows launcher (PORT=3000)
├── RUN_ON_ANY_PC.bat          # Portable Windows launcher
├── start_bugsense.bat         # Alternate batch starter
└── package.json               # Project metadata & npm start script
```

---

## Running BugSense

### Option 1: Node.js CLI

```bash
npm install
npm start
```

Open **`http://localhost:3000`** (override port via the `PORT` environment variable).

### Option 2: Windows Batch Launcher

Double-click **`run.bat`** (or **`RUN_ON_ANY_PC.bat`**) to start the server on port `3000` and open `http://127.0.0.1:3000`.

### Running Diagnostic Verification Tests

```bash
node tests.js
```
