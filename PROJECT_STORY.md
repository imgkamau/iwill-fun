# Blind I Will — Build Story

A full account of what was built, how, and why — from empty repo to live product.

---

## What Is It?

**Blind I Will** is a blind micro-favors marketplace.

- **Sellers** post "I will..." offers: creative, funny, or useful tasks they'll do for a small amount of money (e.g. "I will roast your LinkedIn bio", "I will draw your pet as a medieval knight").
- **Buyers** pay blindly — they pick an amount between $1 and $15 and get matched with a random offer in that price range. They don't know what they're getting until after they pay.
- After payment, the buyer sees what they got and can message the seller directly in-app.

The whole point is the surprise. It's chaos on purpose.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16, App Router, TypeScript, `src/` dir |
| Database | PostgreSQL via Prisma 5 |
| Auth | Clerk (magic link — no password, no OAuth) |
| Payments | Stripe Checkout (live keys) |
| Email | Resend (message notifications) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Deployment | Railway (app + PostgreSQL plugin) |
| Domain | snowrequest.com |

---

## Phase 1 — Foundation

Started from an empty git repo with only a stub `CLAUDE.md`.

**What was built:**
- Scaffolded a full Next.js 16 app (`create-next-app`) into a temp dir, then copied files over (workaround: `create-next-app` refuses to scaffold into a non-empty directory)
- Configured Tailwind v4 and shadcn/ui
- Set up Prisma 5 with a PostgreSQL schema: `User`, `Offer`, `Purchase`
- Configured Clerk for authentication with magic link sign-in
- Built the root layout with `ClerkProvider`, a navigation bar, and theme support
- Created `src/proxy.ts` for Clerk route protection (Next.js 16 renamed `middleware.ts` → `proxy.ts`)
- Added `.env.example` with all required variables

**Key gotchas hit:**
- Next.js 16 middleware file is `src/proxy.ts`, not `src/middleware.ts`
- `ClerkProvider` fails during static rendering — fixed with `export const dynamic = 'force-dynamic'` in root layout
- Stripe client must be lazily initialised — instantiating at module load time causes build failure when `STRIPE_SECRET_KEY` is missing
- Prisma 7 has breaking changes (removes `url = env("DATABASE_URL")`). Stayed on Prisma 5.

---

## Phase 2 — Core Features

**Offers API (`/api/offers`):**
- `GET` — public browsing feed with tag and price filters
- `POST` — authenticated sellers create offers
- `PATCH` / `DELETE` — sellers edit or remove their own offers
- `contactInfo` is **never** exposed in public offer responses — only revealed after a completed purchase

**Browse page (`/browse`):**
- Public feed of active offers
- Filter by tag (roast, art, code, music, etc.)
- Each offer shows title, description, price, tags, and seller name

**Dashboard (seller tools):**
- **My Offers** — list, create, edit, toggle active/inactive
- Shared `OfferForm` component used for both create and edit
- Auth guard in `dashboard/layout.tsx` that also upserts the Clerk user into the DB on every visit (ensures the user record exists before any DB operations)

---

## Phase 3 — The Money Flow

This is the core mechanic.

### Buy page (`/buy`)
- Buyer picks an amount using a slider ($1–$15)
- Clicks "Buy Blind"
- Frontend calls `POST /api/checkout` with `{ budgetMin, budgetMax, amount }`

### Checkout API
- Creates a Stripe Checkout session
- Saves a `Purchase` record with status `PENDING`
- Returns the Stripe-hosted checkout URL
- Buyer is redirected to Stripe to pay

### After payment
- Stripe redirects the buyer to `/reveal/[stripeSessionId]`
- The reveal page polls `GET /api/purchases?stripeSessionId=X` every 2 seconds

### Stripe webhook (`/api/webhooks/stripe`)
- Stripe fires `checkout.session.completed`
- Webhook verifies the signature using `request.text()` (raw body — using `request.json()` breaks signature verification)
- Queries all active offers where `price <= amountPaid` and seller is not the buyer
- Picks a random match (rating-weighted: sellers with ≥80% positive feedback get 2× chance)
- Updates the Purchase: `status = PAID`, `offerId = matched offer`

### Reveal page
- Polling detects `status === PAID`
- Shows the matched offer: title, description, and seller's contact info
- Confetti fires
- In-app message thread opens immediately

---

## Phase 4 — Enhancements

### Dark mode
- Added `next-themes` with a `ThemeProvider` wrapper
- `ThemeToggle` button in the nav bar (moon/sun icon)
- Tailwind's `.dark` class-based theming (CSS variables already set up in `globals.css`)

### AI offer idea generator
- Integrated `@anthropic-ai/sdk` (Claude API)
- Sellers can click "Generate Ideas" on the offer form
- AI suggests "I will..." offer titles based on the seller's chosen tags

### Chaos feed (landing page)
- Rotating display of random offer ideas from `CHAOS_SEEDS` in constants
- Makes the landing page feel alive without requiring real data

### Emoji tags
- Tags display as emoji badges throughout the UI
- Each tag has a defined emoji in `TAG_META` (constants)

### Seller badges
- Sellers with consistently positive feedback show a badge on their offers

### Rating-weighted matching
- Good sellers (≥80% thumbs up, minimum 3 reviews) get double-weighted in the random match pool

---

## Phase 5 — In-App Messaging

Originally, the reveal page showed the seller's `contactInfo` (email/social handle) and told buyers to reach out directly. This was replaced with a full in-app messaging system.

**What changed:**
- Added a `Message` model to the Prisma schema (linked to `Purchase`)
- Created `POST /api/messages` — send a message (buyer or seller)
- Created `GET /api/messages?purchaseId=X` — fetch thread (only buyer or seller can read)
- Built `MessageThread` component: chat bubble UI, polls every 5 seconds, Enter to send
- Built `SaleThread` component: seller-facing wrapper for the same thread
- Reveal page now shows the `MessageThread` instead of a raw contact info box
- Added **My Sales** page to the dashboard — sellers see all completed purchases of their offers, each with a message thread

**Email notifications via Resend:**
- When a message is sent, the other party gets an email notification
- Implemented with `Resend` (lazily initialised — same pattern as Stripe to avoid build failures)
- Emails sent from `notifications@snowrequest.com`
- If Resend is not configured or the send fails, the response is never blocked

---

## Phase 6 — Rename & Domain

- App renamed from **I Will Fun** → **Blind I Will** throughout the codebase
- Custom domain: **snowrequest.com** (and www.snowrequest.com)
- Stripe webhook updated to `https://snowrequest.com/api/webhooks/stripe`
- Clerk switched to production instance (magic link only — Google OAuth was not set up)
- Production Stripe live keys configured in Railway

---

## Pricing Model

Originally the app had 4 budget ranges ($1–$5, $5–$15, $15–$30, $30–$50). This was simplified to a **single $1–$15 range** with a slider, so buyers choose their exact amount. The seller sees only that someone paid — not what range the buyer picked.

All money is stored in **cents as integers** (never floats). A $5 offer is stored as `500`.

---

## Deployment (Railway)

1. Railway project connected to the repo
2. PostgreSQL plugin auto-injects `DATABASE_URL`
3. `railway.json` and `nixpacks.toml` handle the build:
   - `npx prisma generate` → `npx next build`
   - Start: `npx prisma migrate deploy && npx next start -p $PORT`
4. All environment variables set in Railway dashboard
5. Stripe webhook registered at `https://snowrequest.com/api/webhooks/stripe`

**Railway variable tip:** Use `MSYS_NO_PATHCONV=1` prefix when setting variables via CLI on Git Bash — otherwise paths like `/sign-in` get expanded to Windows paths.

---

## Seed Data

Since the app requires existing offers for the blind matching to work, a seed script was built (`prisma/seed.ts`) with:

- 5 fictional seed sellers (The Roastmaster, Art Gremlin, Code Whisperer, Name Genie, Chaos Coach)
- 51 offers spread across all price points and all tags
- Offers use stable IDs so the script is safe to re-run (upsert, not insert)

Run against the live DB:
```bash
DATABASE_URL="your-railway-db-url" npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
```

---

## How Buyers and Sellers Work

There are **no separate roles**. Any user can be a buyer, a seller, or both simultaneously.

- **You become a seller** by creating an offer in Dashboard → My Offers
- **You become a buyer** by going to /buy and paying

The only enforced rule: you cannot be matched with your own offer. The webhook excludes offers where `sellerId === buyerId`.

The dashboard reflects both roles:
- **My Offers** — your active listings (seller view)
- **My Purchases** — blind favors you bought (buyer view)
- **My Sales** — purchases others made from your offers, with messaging (seller fulfillment view)

---

## What's Still Open

- **Seller payouts** — all payments go to the app's Stripe account. Sellers need to be paid manually. Stripe Connect would automate this but adds significant complexity.
- **Resend domain verification** — `snowrequest.com` needs to be verified in the Resend dashboard for the `notifications@snowrequest.com` sender address to work reliably.
- **GitHub remote** — commits exist locally but haven't been pushed to a GitHub remote, so Railway hasn't received the latest code changes via auto-deploy.

---

## File Map (Key Files)

```
src/
├── proxy.ts                          # Clerk route protection (Next.js 16)
├── app/
│   ├── layout.tsx                    # Root layout, ClerkProvider, ThemeProvider
│   ├── page.tsx                      # Landing page with ChaosFeed
│   ├── browse/page.tsx               # Public offer feed
│   ├── buy/page.tsx                  # Blind buy flow
│   ├── reveal/[sessionId]/page.tsx   # Post-payment reveal + messaging
│   ├── dashboard/
│   │   ├── layout.tsx                # Auth guard + user upsert
│   │   ├── offers/                   # Seller CRUD
│   │   ├── purchases/page.tsx        # Buyer history
│   │   └── sales/page.tsx            # Seller fulfillment + messaging
│   └── api/
│       ├── offers/route.ts           # GET (browse), POST (create)
│       ├── offers/[offerId]/route.ts # PATCH, DELETE
│       ├── checkout/route.ts         # Create Stripe session
│       ├── webhooks/stripe/route.ts  # Random match on payment
│       ├── purchases/route.ts        # Buyer purchase history
│       ├── purchases/[id]/route.ts   # Single purchase + reveal
│       └── messages/route.ts         # In-app messaging
├── components/
│   ├── nav.tsx                       # Navigation + theme toggle
│   ├── offer-card.tsx                # Offer display card
│   ├── offer-feed.tsx                # Filterable offer list
│   ├── offer-form.tsx                # Create/edit offer form
│   ├── budget-picker.tsx             # Slider for blind buy amount
│   ├── reveal-card.tsx               # Post-payment reveal UI
│   ├── message-thread.tsx            # In-app chat (buyer view)
│   └── sale-thread.tsx               # In-app chat (seller view)
└── lib/
    ├── prisma.ts                     # Prisma singleton
    ├── stripe.ts                     # Stripe lazy singleton
    ├── constants.ts                  # BUDGET_RANGES, TAG_META, CHAOS_SEEDS
    └── get-or-create-user.ts         # Handles Clerk dev→prod clerkId changes
prisma/
├── schema.prisma                     # User, Offer, Purchase, Message models
└── seed.ts                           # 51 seed offers across 5 fictional sellers
```
