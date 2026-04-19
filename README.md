Email Meter Client Frontend
=============================

Vue 3 (compat) + Vite + Vuex 4. App code lives in `app/`.

## Requirements

- **Node.js** 18 or 20 (see `engines` and `.nvmrc` in this folder).
- **npm** 9+.

## Install

**Option A — from this folder (`emailmeter-v3/`):**

```bash
cd emailmeter-v3
npm install
```

**Option B — from parent `client-frontend/`:**

```bash
cd client-frontend
npm run install:app
```

## Local development

### Fastest: one command (dummy + Vite)

From `emailmeter-v3/`:

```bash
npm run dev:with-dummy
```

From `client-frontend/`:

```bash
npm run dev:with-dummy
```

Then open **http://localhost:8123/**. The dummy API listens on **8022** in the same terminal (labels `dummy` and `vite` in the log).

With `.env.development`, `ENDPOINT_BACKEND` and `ENDPOINT_BQIP` are empty so **Vite proxies** `/api`, `/bqi`, `/login`, and `/wafflejs` to `http://localhost:8022`. The real backend URL is only needed for production-like env files.

### Two terminals (same result)

If you prefer separate windows:

1. **Dummy API (8022):** `npm run start-dummy-api`
2. **Frontend (8123):** `npm run dev`

If you see **“Port 8022 is already in use”**, a dummy is already running; you do not need a second one. To restart it, stop the old process (Windows: `netstat -ano | findstr :8022` then `taskkill //PID <pid> //F` from Git Bash, or `Stop-Process -Id <pid> -Force` in PowerShell).

Optional dummy port: `DUMMY_API_PORT=8030 npm run start-dummy-api` (then align Vite proxy / login redirect if you change the default).

### Aliases

- `npm run serve` is the same as **`npm run dev`** (Vite).
- `npm run serve:dummy` / `npm run serve:backend` call **`dev:with-dummy`** / **`dev:with-api`** (cross-platform; no shell `&`).

## Dummy: switch user tier

Example: `GET http://localhost:8022/rol-switch/?tiers=premium,team` (comma-separated role names).

Roles: `premium`, `team`, `basic`.

## Build

```bash
npm run build
```

Output: `dist/basic/`.

## Tests

- **Full:** `npm run full-test` — cleanup, test build, then mocha.
- **Unit only:** `npm test` (expects a build where the test setup needs it; see `package.json`).

## Lint

```bash
npm run lint
npm run lint:fix
```
