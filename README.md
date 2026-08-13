# Ticket System Frontend

React + TypeScript agent workspace for the Ticket System backend.

## Phase B1 (current)

- Login + auth session (`/auth/login`, `/auth/me`, refresh token)
- App shell (sidebar + topbar)
- Agent inbox (3-column layout)
- Ticket details + timeline + header actions
- Customer 360 panel (real backend data)
- WhatsApp conversation + send message
- Socket.IO realtime updates
- **B1 polish:** toasts, loading/empty/error states, search, reconnecting indicator

### Before B2

Run the full acceptance checklist: [`docs/B1_ACCEPTANCE.md`](docs/B1_ACCEPTANCE.md)

## Stack

- React 19 + TypeScript + Vite
- React Router, TanStack Query, Zod, React Hook Form
- Tailwind CSS v4
- Socket.IO Client

## Setup & Running

```bash
npm install
cp .env.example .env.local  # Optional personal overrides
```

### Running Frontend Locally

- **Connect to Local Backend** (`http://localhost:3000`):
  ```bash
  npm run dev:local
  # or standard dev command:
  npm run dev
  ```

- **Connect to Production Backend** (`https://ticket-backend-3y3j4p-1610bb-94-130-35-208.traefik.me`):
  ```bash
  npm run dev:prod
  ```

- **Custom Backend URL**:
  Set `VITE_BACKEND_TARGET` in `.env.local` or environment variable:
  ```bash
  VITE_BACKEND_TARGET=http://your-custom-backend:3000 npm run dev
  ```

## Scripts

- `npm run dev` / `npm run dev:local` — dev server with local backend (`http://localhost:3000`)
- `npm run dev:prod` — dev server connected to production backend
- `npm run build` — production build
- `npm run typecheck` — TypeScript check

## Architecture

Feature-based modules under `src/features/` with centralized API (`src/lib/api`) and socket (`src/lib/socket`) layers.
