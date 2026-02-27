# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project: I Will Fun

A blind micro-favors marketplace. Sellers post "I will..." offers; buyers pay blindly for a random match in their budget range.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, `src/` dir)
- **Database**: PostgreSQL via Prisma 5
- **Auth**: Clerk (magic link + social)
- **Payments**: Stripe Checkout
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Deployment**: Railway

## Key Architecture

### Money in cents
All prices (`price`, `amountPaid`, `budgetMin`, `budgetMax`) are **integers in cents**. Never use floats for money.

### contactInfo is secret
`Offer.contactInfo` must **never** appear in `GET /api/offers` responses. It's only exposed via `GET /api/purchases/[purchaseId]` when `status === 'PAID'`.

### Clerk userId vs Prisma id
`auth()` returns a Clerk `userId` (e.g. `user_xxx`). Always query `User` by `clerkId`, not Prisma `id`.

### Stripe webhook
`POST /api/webhooks/stripe` uses `request.text()` (raw body) then `JSON.parse()`. Never `request.json()` — it breaks signature verification. Route has `export const runtime = 'nodejs'`.

### redirect() gotcha
`redirect()` from `next/navigation` cannot be called inside `try/catch`. Always call after the try/catch block.

### User upsert in dashboard layout
`src/app/dashboard/layout.tsx` upserts the Clerk user into the DB on every dashboard visit. This ensures users exist before any CRUD operations.

## Build Commands

```bash
npm run dev          # Development server
npm run build        # Production build
npm run lint         # ESLint
npx prisma generate  # Generate Prisma client (after schema changes)
npx prisma migrate dev --name <name>  # Create + apply migration (dev)
npx prisma migrate deploy             # Apply migrations (prod)
npx prisma studio    # DB GUI
```

## Important Files

- `prisma/schema.prisma` — DB schema (User, Offer, Purchase)
- `src/lib/prisma.ts` — Prisma client singleton
- `src/lib/stripe.ts` — Stripe client (lazy init, safe during build)
- `src/lib/constants.ts` — BUDGET_RANGES, ALLOWED_TAGS
- `src/proxy.ts` — Clerk route protection (Next.js 16 "proxy" convention)
- `src/app/dashboard/layout.tsx` — Auth guard + user upsert

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:
- `DATABASE_URL` — PostgreSQL connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` — from Clerk dashboard
- `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` + `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — from Stripe dashboard
- `NEXT_PUBLIC_APP_URL` — Your app's public URL

## Railway Deployment

1. Connect repo to Railway
2. Add PostgreSQL plugin (auto-injects DATABASE_URL)
3. Set all env vars in Railway dashboard
4. Add Stripe webhook: `https://your-app.up.railway.app/api/webhooks/stripe` → event: `checkout.session.completed`
5. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## Blind Buy Flow

```
/buy → POST /api/checkout { budgetMin, budgetMax }
     → Stripe Checkout session created, Purchase(PENDING) saved
     → Redirect to Stripe
→ Stripe → redirect to /reveal/[stripeSessionId]
→ /reveal polls GET /api/purchases?stripeSessionId=X every 2s
→ Stripe webhook → random match → Purchase(PAID, offerId=matched)
→ Poll detects PAID → show offer + contactInfo + confetti
```

## Prisma / Next.js Version Notes

- Using **Prisma 5** (not 7) — schema.prisma still uses `url = env("DATABASE_URL")`
- Using **Next.js 16** — middleware file is now `src/proxy.ts` (not `middleware.ts`)
- Root layout has `export const dynamic = 'force-dynamic'` to prevent Clerk from failing during static rendering
