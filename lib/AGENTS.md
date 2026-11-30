# Core Libraries

## Overview

Shared utilities, type definitions, Supabase client, and formatting helpers. These are imported across the app by both server and client components.

## Key files

| File | Purpose |
|---|---|
| `supabase.ts` | Initializes Supabase client with env validation; throws if missing credentials |
| `types.ts` | TypeScript interfaces: `Car`, `Inquiry`, `CarFilters`, enums for `CarStatus`, `FuelType`, `TransmissionType` |
| `format.ts` | `formatPrice`, `formatMileage`, `formatDate` utilities using Intl API |
| `utils.ts` | `cn()` class name merger using `clsx` + `tailwind-merge` |

## Conventions

- Supabase client is a named export `supabase` (not default) for tree-shaking.
- Types are strict: no `any`, interfaces for all data shapes.
- Format functions accept raw values (number for price/mileage, string/Date for date) and return formatted strings.
- `cn()` accepts any number of class values (strings, arrays, objects) and returns a merged string.

## Gotchas

- `supabase.ts` will throw at module evaluation time if `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing or invalid. This crashes the dev server and build.
- Supabase Storage bucket `car-images` must be created manually in Supabase dashboard before uploads work.
- RLS policies on `cars` table: public read for `available`/`reserved`, admin full access. Service role key needed for admin operations (server only).