# Transmittal Flow Frontend

Next.js App Router frontend for the PhilHealth claims workflow.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- Biome

## Local Development

Install dependencies:

```bash
pnpm install
```

Start the dev server:

```bash
pnpm dev
```

The frontend expects the backend origin in `.env.local`:

```bash
API_ORIGIN=http://localhost:8000
```

Use `NEXT_PUBLIC_API_BASE_URL` only if browser-side code must call the backend
directly. The default app structure treats Next.js as the server boundary, so
server components, server actions, and route handlers call the backend.
The frontend automatically targets the backend's versioned API at `/api/v1`.

## Project Structure

- `app/`: routes, layouts, route handlers, and server actions
- `app/(authenticated)/`: protected routes rendered inside the shared app shell
- `components/layout/`: shared authenticated shell and navigation
- `components/ui/`: shared UI primitives
- `lib/api/`: backend client, shared types, and domain API modules
- `lib/auth.ts`: cached authenticated session helper for protected routes

## Checks

```bash
pnpm lint
pnpm typecheck
```
