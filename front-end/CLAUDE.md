# Front-end

Vue 3 single-page application in TypeScript, built with Vite. It uses Vue Router and Pinia. The
working rules and comment style in the repository root `.claude/` also apply here.

## Commands

Run these from `front-end/`. Use npm, because the lock file is package-lock.json. Do not use pnpm
or yarn.

- Install dependencies: `npm ci`
- Run the dev server: `npm run dev`
- Run all tests once: `npm run test:unit -- --run`
- Run one test file: `npm run test:unit -- --run src/api/__tests__/client.spec.ts`
- Check types: `npm run type-check`
- Lint: `npm run lint` (this also rewrites files to fix what it can)
- Check types and build: `npm run build`

Run the tests, the type check and the linter before reporting a change as done.

## Layout

- `src/views/` holds one component per route, named `*View.vue`.
- `src/components/` holds everything else. Group the components of one feature in a subfolder, as
  in `src/components/login/`.
- `src/stores/` holds Pinia stores. Create the folder with the first store.
- `src/api/` holds the API client.
- Tests go in a `__tests__` folder beside the code they cover, named `*.spec.ts`.
- Import across folders with the `@/` alias, which points at `src/`.

## Components

- Write components with `<script setup lang="ts">` and the Composition API.
- Scope component styles with `<style scoped>`.
- Lazy-load route components with `() => import(...)`. Only the home page is imported eagerly.
- Omit semicolons and use single quotes in TypeScript.

## Calling the back end

- Call the back end through `api()` from `@/api/client`. Do not call `fetch` directly.
- Pass the path without the `/api` prefix, because `api()` adds it: `api<User>('/users/1')`.
- Every failure is an `ApiError`. Its `status` is 0 when no response arrived, and its `errors`
  lists the rejected fields when validation failed.
- The dev server forwards `/api` to `localhost:8080`, so the back end must be running.
