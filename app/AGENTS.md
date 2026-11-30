# App Router Pages

## Overview

Next.js App Router pages for the public showroom and the admin dashboard. Server components fetch data from Supabase at build/render time; client components handle interactivity (filters, forms, image uploads).

## Key files

| File | Owns |
|---|---|
| `app/page.tsx` | Homepage with hero and featured cars |
| `app/inventory/page.tsx` | Public inventory listing with SSR data |
| `app/inventory/InventoryClient.tsx` | Client-side filtering and sorting |
| `app/cars/[id]/page.tsx` | Car detail page (SSR + client gallery/inquiry) |
| `app/cars/[id]/CarDetailClient.tsx` | Image gallery with thumbnails |
| `app/cars/[id]/CarInquiryForm.tsx` | Customer inquiry submission |
| `app/contact/page.tsx` | Contact page with general inquiry |
| `app/admin/page.tsx` | Admin dashboard shell |
| `app/admin/AdminDashboardClient.tsx` | Full admin dashboard (auth, cars CRUD, inquiries) |

## Conventions

- Server components import `supabase` from `@/lib/supabase` and fetch data directly.
- Client components are marked with `"use client"` and handle browser interactions.
- Dynamic routes use the `[id]` folder convention.
- Metadata is exported from each page for SEO.
- No `revalidate` export due to Next.js 16 `cacheComponents` compatibility.

## Gotchas

- `notFound()` must be imported from `next/navigation` (not `next`).
- `supabase` client will throw at build time if `.env.local` is missing valid credentials; wrap in try/catch or guard if needed.