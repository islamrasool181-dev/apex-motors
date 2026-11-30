# UI Components

## Overview

Reusable React components for the public showroom. All components live here and are imported by pages under `app/`. They follow a single responsibility principle: each component does one thing well.

## Key files

| File | Purpose |
|---|---|
| `Header.tsx` | Sticky navigation with logo, links, mobile hamburger menu, scroll shadow |
| `Footer.tsx` | Site footer with brand, navigation columns, contact info, social links |
| `CarCard.tsx` | Car display card: image, title, key specs, price, status badge, view link |

## Conventions

- Components are client components by default (use `"use client"` at top) since they contain interactive elements.
- Props are typed with TypeScript interfaces defined inline or imported from `@/lib/types`.
- Styling uses Tailwind CSS classes with the design system colors (`bg-surface`, `text-accent`, etc.).
- The `cn()` utility from `@/lib/utils` merges conditional class names.
- Images use `next/image` with `fill` + `object-cover` inside relative containers.
- CarCard accepts a `Car` object and renders a link to `/cars/[id]`.

## Gotchas

- `next/image` requires the image domain to be allowed in `next.config.ts` if using external URLs (Supabase Storage URLs work by default with the current config).
- Header mobile menu uses a simple `useState` toggle; no external menu library needed.