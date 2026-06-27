# TaskFlow

A collaborative project hub for product teams. Plan, track, and ship work together with boards, analytics, team management, and a shared calendar.

This is a full-stack web app built with **TanStack Start** + **React** + **Tailwind CSS v4** + a **Postgres backend** (Supabase) for auth and data.

## Features

- Email + password authentication + Google sign-in
- User profiles & role-based access
- Projects, Kanban board tasks, team members, and calendar events
- Landing page with marketing sections and pricing
- Dark/light theme support
- Fully responsive UI

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | TanStack Start v1 (Vite 7) |
| UI | React 19, Tailwind CSS v4, Radix UI primitives, Framer Motion |
| State & Data | TanStack Query, TanStack Router |
| Backend | Postgres via Supabase client |
| Auth | Supabase Auth + cloud OAuth broker |
| Validation | Zod |

## Prerequisites

- **Node.js 20+** or **Bun 1.1+**
- A **Supabase project** (or compatible Postgres backend) with the required environment variables

This project is configured to use **Bun** as the package manager. Lockfiles are included in the repo.

## Local setup

1. **Clone the repo**

   ```bash
   git clone <your-repo-url>
   cd tanstack_start_ts
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

   Or with npm:

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env` to `.env.local` if you need to override values locally, or keep the provided `.env` values for shared development.

   ```bash
   cp .env .env.local
   ```

   Then fill in the values from your Supabase project settings.

   > The `.env` file contains the public Supabase URL and publishable key. Private secrets (e.g. service-role keys) should be managed via your hosting provider's secrets panel, not committed to the repo.

4. **Run the dev server**

   ```bash
   bun dev
   ```

   The app will be available at `http://localhost:8080` (or the port shown in the terminal).

## Environment variables

| Variable | Description | Required |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL (public) | Yes |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon / publishable key (public) | Yes |
| `VITE_SUPABASE_PROJECT_ID` | Supabase project identifier | Yes |
| `SUPABASE_URL` | Server-side Supabase project URL | Yes |
| `SUPABASE_PUBLISHABLE_KEY` | Server-side Supabase publishable key | Yes |
| `SUPABASE_PROJECT_ID` | Server-side Supabase project identifier | Yes |

These variables are injected by your hosting runtime for preview/published builds. For local development, place them in `.env` or `.env.local`.

## Available scripts

| Command | What it does |
| --- | --- |
| `bun dev` | Start the Vite development server with HMR |
| `bun build` | Build the production app |
| `bun build:dev` | Build in development mode |
| `bun preview` | Preview the production build locally |
| `bun lint` | Run ESLint across the project |
| `bun format` | Format the project with Prettier |

> **Tests:** The project currently does not include a test runner. When you're ready, add Vitest or Jest and expose it as `bun test`.

## How to build the app

```bash
# Install dependencies
bun install

# Build for production
bun build

# Preview the production build locally
bun preview
```

The production output is generated in the `dist/` directory.

## Linting and formatting

```bash
# Check for lint issues
bun lint

# Auto-format everything
bun format
```

## Project structure

```
├── src/
│   ├── components/        # Reusable UI components
│   ├── hooks/             # Custom React hooks
│   ├── integrations/      # Supabase client + cloud auth wrapper
│   ├── lib/               # Utility functions and hooks
│   ├── routes/            # TanStack file-based routes
│   ├── styles.css         # Tailwind v4 + design tokens
│   └── router.tsx         # TanStack Router setup
├── supabase/
│   ├── migrations/        # Database migrations
│   └── config.toml        # Supabase local config
├── .env                   # Local environment variables
├── package.json           # Dependencies & scripts
└── README.md
```

## Deployment

This app is designed to run on any platform that supports Vite + Node/Bun. For the included backend, set the Supabase environment variables in your hosting provider. Changes pushed to the connected GitHub repository can trigger preview and production deployments via your CI/CD pipeline.

## Contributing

1. Create a branch for your feature or fix.
2. Run `bun lint` and `bun format` before committing.
3. Open a pull request.

## License

[MIT](LICENSE) — or update to match your project license.
