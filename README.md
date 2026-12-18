# PixelMart Client

PixelMart is a responsive digital-product marketplace for buyers, sellers, and administrators. This repository contains the Next.js App Router frontend, public marketplace pages, AI product finder, checkout flows, and role-based dashboards.

## Live URL

`https://YOUR-WEB-DOMAIN.example.com`

## Client features

- Public home, product search/details, reviews, about, contact, privacy, terms, and profile pages.
- Buyers: cart, Stripe checkout, purchases, downloads, reviews, profile, and overview dashboard.
- Sellers: product management, seller application, sales, earnings, reviews, public profile, and charts.
- Admins: user, product, category, order, payment, review, and analytics dashboards.
- Shared UI: responsive Navbar/Footer, loading and empty states, sonner notifications, image upload, and AI Product Finder.

## Technology and packages

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Turbopack.
- Runtime packages: `@base-ui/react`, `better-auth`, `class-variance-authority`, `cn`, `lucide-react`, `motion`, `next`, `next-themes`, `react`, `react-dom`, `recharts`, `shadcn`, `sonner`, `tw-animate-css`.
- Development packages: `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss`, `typescript`.

## Environment variables

Set `NEXT_PUBLIC_API_URL` to the deployed Express API origin. `.env.example` contains the variable name only. Do not put server secrets in the client environment.

## Local development

```bash
npm install
copy .env.example .env.local
npm run dev
```

The client normally runs on `http://localhost:3000`. Next.js rewrites `/api/*` to `${NEXT_PUBLIC_API_URL}/api/*`, preserving browser cookies for the API. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before release.

## Authentication

Better Auth owns the browser session. Client API calls use `credentials: "include"`; the Express backend verifies the session cookie with `verifyToken`, then applies role middleware and ownership checks. The client never receives Better Auth secrets, Stripe secret keys, Cloudinary API secrets, or the AI provider key.

## Four major implementation challenges

1. Building a role-aware marketplace shell and protected buyer, seller, and admin dashboards.
2. Connecting cart, checkout, paid orders, downloads, and recent-download activity to the API.
3. Providing responsive review, moderation, profile, analytics, loading, empty, and error states.
4. Integrating the safe AI product finder with approved-only recommendations and normal-search fallback.

## Admin setup

Configure an administrator through the server promotion script using the placeholder `YOUR_ADMIN_EMAIL`; never add real credentials to this repository.
