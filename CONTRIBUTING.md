# Contributing to Apex Motors

Thanks for your interest in contributing to Apex Motors! This document explains the workflow and the conventions we ask for so that contributions stay easy to review and merge.

## Ways to contribute

- **Report a bug** — open an issue with a minimal, reproducible description.
- **Suggest a feature** — open an issue describing the problem and the proposed behavior.
- **Improve the project** — submit a pull request (documentation, accessibility, tests, or code).

## Before you start

1. Read the [README](./README.md) and [AGENTS.md](./AGENTS.md) for an overview of the project and stack.
2. Set up your local environment (see the "Installation" section of the README).
3. For anything non-trivial, open an issue first to discuss the approach.

## Development workflow

1. Fork the repository and create a feature branch from `master`:
   ```bash
   git checkout -b feat/your-feature
   ```
2. Make your changes.
3. Verify the project builds:
   ```bash
   npm run build
   npm run lint
   ```
4. Commit with a clear, imperative message (e.g., `Fix contact form validation`).
5. Push your branch and open a pull request against `master`.

## Code style

- Keep components small and focused on a single responsibility.
- Use TypeScript interfaces for all data structures.
- Use `lib/utils.ts` for class merging.
- Keep components inside `components/` and pages under `app/` (Next.js App Router).
- Manage all CSS with Tailwind CSS — no custom stylesheets.

## Pull request checklist

- [ ] The build passes locally (`npm run build`).
- [ ] Lint passes (`npm run lint`).
- [ ] No secrets or environment values are committed.
- [ ] The PR description explains what changed and why.

## Licensing

Apex Motors is licensed under the [MIT License](./LICENSE). By submitting a pull request, you agree that your contribution is licensed under the same terms.
