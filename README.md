# StudyOS

An all-in-one student productivity and learning platform built as a TypeScript monorepo.

## Project Structure

```text
.
├── apps/
│   ├── web/                # React + Vite + TypeScript + Tailwind CSS frontend
│   │   ├── public/         # Static assets, PWA manifest, service worker
│   │   └── src/
│   │       ├── components/ # Feature views & UI components
│   │       ├── lib/        # Utilities (API client, i18n, audio, export, storage)
│   │       ├── store/      # Zustand state stores
│   │       ├── styles/     # Global CSS & Tailwind setup
│   │       ├── App.tsx
│   │       └── main.tsx
│   └── api/                # Vercel Serverless Functions + MongoDB (Mongoose)
│       ├── api/            # HTTP route handlers (auth, tasks, subjects, flashcards, notes, settings, analytics)
│       └── src/
│           ├── config/     # Environment & database configuration
│           ├── lib/        # Auth & HTTP helpers
│           ├── middleware/ # Request middleware
│           ├── models/     # Mongoose schemas & models
│           ├── seed/       # Database seed script
│           └── services/   # Domain logic (e.g. SM-2 spaced repetition)
├── packages/
│   ├── shared/             # Shared TypeScript types, enums, and constants
│   ├── validation/         # Shared Zod schemas
│   └── api-client/         # Shared typed API client
├── .env.example            # Environment variable template
├── package.json            # Monorepo workspaces & scripts
├── tsconfig.base.json      # Shared TypeScript configuration
└── vercel.json             # Vercel build & routing configuration
```

## Getting Started

1. Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI and JWT secrets.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the web app in development mode:
   ```bash
   npm run dev:web
   ```
4. Run type checks across all workspaces:
   ```bash
   npm run typecheck
   ```
5. Build for production:
   ```bash
   npm run build
   ```

## Deployment (Vercel)

1. Connect the repository to Vercel.
2. Add the environment variables from `.env.example` in your Vercel Project Settings.
3. Deploy — `vercel.json` builds `apps/web/dist` and routes `/api/*` to serverless functions.
