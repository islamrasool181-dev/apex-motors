# Apex Motors

Apex Motors is a car showroom web application built with **Next.js (App Router)** and **Supabase**. It provides a public-facing showroom — browse the inventory, view individual car details, and submit inquiries — alongside an **admin dashboard** for managing cars and dealer settings.

When Supabase credentials are not configured, the public pages gracefully fall back to bundled demo data, so the site works out of the box with no backend.

## Features

- **Home** — hero, "how it works," and calls to action.
- **Inventory** — browse all listed cars with a responsive card grid.
- **Car detail** — full specs, photos, and an inquiry form per car.
- **Contact** — general inquiry form.
- **Admin dashboard** — manage cars and dealer settings (auth-gated).
- **WhatsApp** — optional per-dealer WhatsApp link configuration.
- **Supabase + demo fallback** — the app queries Supabase when configured and otherwise renders demo data, so it is deployable immediately.

## Technology stack

| Layer | Tech |
|-------|------|
| Language / runtime | TypeScript, Node.js |
| Framework | Next.js 16 (App Router, Turbopack) |
| Backend / DB | Supabase (Postgres, Auth, Storage) |
| Styling | Tailwind CSS 4 |
| Icons / motion | `lucide-react`, `motion` |
| Utilities | `clsx`, `tailwind-merge` |

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file (see next section)
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

> **Note:** If you skip `.env.local`, the public pages render demo data and the app still runs. The admin features and live inventory require real Supabase credentials.

### Other commands

```bash
npm run build   # production build
npm start       # run the production build
npm run lint    # run ESLint
```

## Environment variables

All configuration is read from `.env.local` (never committed). Copy `.env.example` to `.env.local` and fill in the values.

| Variable | Required | Description |
|----------|:--------:|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | optional* | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | optional* | Supabase anon (publishable) key. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional | WhatsApp number (digits only) used for `wa.me`/links in the UI. |

\* The two Supabase variables are required for live data and the admin dashboard; without them the app runs on demo data.

The Supabase schema can be provisioned from [`supabase_schema.sql`](./supabase_schema.sql).

## Project structure

```
app/
  (public)/        # Home, inventory, car detail, contact
  (admin)/         # Auth-gated admin dashboard
components/        # Shared React components
lib/               # Supabase client, types, helpers, demo data
docs/specs/        # Design/build specs (NNNN-title.md)
```

## Deployment

Apex Motors is built to deploy to **Vercel**. Set the three environment variables above in the Vercel dashboard, and the same demo fallback applies until Supabase is wired up.

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) for setup, workflow, and code-style conventions before opening a pull request.

## License

This project is licensed under the [MIT License](./LICENSE).
