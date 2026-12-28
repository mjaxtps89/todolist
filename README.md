# StudyOS

An all-in-one student productivity and learning platform built as a TypeScript monorepo.

## Architecture

- `apps/web` — React + Vite + TypeScript + Tailwind CSS + TanStack Query + Zustand + Recharts
- `apps/mobile` — React Native + Expo Router
- `apps/api` — Vercel Serverless Functions + MongoDB Atlas (Mongoose) + Zod + JWT
- `packages/shared` — Shared TypeScript types, enums, and constants
- `packages/validation` — Shared Zod schemas
- `packages/api-client` — Shared typed API client

## Local Development

1. Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI and JWT secrets.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the web app:
   ```bash
   npm run dev:web
   ```
4. Run type checks across all workspaces:
   ```bash
   npm run typecheck
   ```

## Deployment (Vercel)

1. Connect the repository to Vercel.
2. Add environment variables from `.env.example` in the Vercel Project Settings.
3. Deploy — `vercel.json` builds `apps/web/dist` and routes `/api/*` to serverless functions.
