# Apex Motors

## Stack

- **Language / Runtime**: TypeScript, Node 24
- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase (Postgres, Auth, Storage)
- **Styling**: Tailwind CSS
- **Package manager**: npm

## Build approach

- **Tracer Bullet**, vertical end to end slices, thin but complete through every layer

## Commands

```bash
# Install
npm install

# Dev server
npm run dev

# Build
npm run build

# Test
npm run test
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`.

## Rules

- Keep components small and focused on a single responsibility.
- Use TypeScript interfaces for all data structures.
- Use `lib/utils.ts` for class merging.
- Keep components inside `components/`.
- Pages follow the Next.js App Router structure under `app/`.
- All CSS should be managed via Tailwind CSS.

## Agent skills

- [audit](.claude/skills/audit/): `anthropic/claude-code`, bootstrapper for AGENTS.md.
- [develop](.claude/skills/develop/): `anthropic/claude-code`, builds features, UI, or backend.
- [test](.claude/skills/test/): `anthropic/claude-code`, writes test suites.
- [debug](.claude/skills/debug/): `anthropic/claude-code`, reproduces and fixes bugs.

## Context files

<!-- Nested AGENTS.md files are listed here as they are created -->

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
