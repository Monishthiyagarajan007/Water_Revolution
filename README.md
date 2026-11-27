# AquaDash

A mobile-first Chennai drinking-water delivery prototype. The current milestone includes the customer storefront and cart/checkout flow, plus an Express API foundation with MongoDB Atlas models, demo OTP sign-in, JWT access/refresh tokens, role authorization, and a repeatable development seed.

## Requirements

- Node.js 20.19+ (Vite 8 requirement)
- pnpm 12+
- MongoDB Atlas URI (or a local MongoDB replica set for transaction-dependent features in later milestones)

## Start locally

1. Install dependencies: `pnpm install`
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`.
3. Start the Vite client and Express API together: `pnpm dev`
4. Open `http://localhost:5173`. The API health endpoint is at `http://localhost:4000/api/health`.

The authentication demo OTP is `123456` in non-production mode. OTP delivery is intentionally stubbed; production SMS delivery is not configured. Never deploy with the development token-secret fallbacks.

## Seed development data

With MongoDB configured, run `pnpm seed` to insert or update a demo supplier, three drivers, ten customers with saved addresses, four products, thirty sample orders, sample subscriptions, can ledger entries, and two coupons. Seeded demo accounts use the phone numbers created by the script. The seed is idempotent; it does not delete existing records.

## API foundation

- `POST /api/auth/send-otp` — request a phone OTP (mock in development)
- `POST /api/auth/verify-otp` — verify OTP and receive access/refresh tokens
- `POST /api/auth/refresh` — rotate refresh token
- `POST /api/auth/logout` — invalidate refresh token
- `GET /api/products` — active MongoDB products, with a catalog fallback for preview
- `GET /api/addresses`, `POST /api/addresses` — authenticated customer address book
- `GET /api/can-ledger/mine` — customer-scoped empty-can and deposit balance
- `POST /api/orders` — customer-only COD order creation; prices and deposits are read server-side
- `GET /api/orders/mine` — customer-scoped order history
- `GET /api/health` — API and database connection status

## Project structure

- `client/` — Vite + React customer interface, React Router, Zustand cart, React Query provider, and Axios-ready API proxy
- `server/models/` — Mongoose models and indexes
- `server/routes/` and `server/controllers/` — Express endpoints and request handlers
- `server/services/` — catalog access and server-side order pricing
- `server/middleware/` — JWT role authorization and Zod request validation
- `server/seed/` — demo data script

This milestone deliberately stops before payment-provider credentials, coupon redemption, driver dispatch, live tracking, subscription automation, invoices, and supplier administration. Phone OTP is a development-only mock and COD checkout stores server-priced orders against authenticated customers and saved addresses; Razorpay integration remains in the next milestone.
