# PixelMart Client

## Project Name

PixelMart — Digital Assets Marketplace (Frontend)

## Purpose

PixelMart Client is the Next.js web application for a digital marketplace where independent creators sell digital products such as templates, UI kits, source code, graphics, and e-books, and buyers can discover, purchase, download, and review them.

## Live URL

https://pixelmart-client-eta.vercel.app

## Key Features

- **Public Marketplace & Discovery:** Homepage with featured, trending, and recently added products, featured creators, customer reviews, search, category browsing, product details, and seller storefronts.
- **AI Product Finder:** Natural-language product recommendation section on the homepage and dedicated `/ai-recommendations` page.
- **Authentication & Role-Based Access:** Email/password login and registration, Google OAuth sign-in, session callback handling, and unauthorized access protection powered by Better Auth.
- **Shopping Cart & Checkout:** Cart management, Stripe checkout flow, and dedicated payment success, cancel, and failed pages.
- **Seller Application Flow:** Buyers can apply to become sellers through the `/become-seller` page.
- **Buyer Dashboard:** Manage profile, view purchases and downloads, and submit/manage product reviews.
- **Seller Dashboard:** Add, edit, and manage products, track sales and earnings, review customer feedback, and manage seller profile.
- **Admin Dashboard:** Manage users, seller applications, categories, products, orders, payments, and reviews.
- **UI & Experience:** Responsive layout, dark/light/system theme toggle, toast notifications, animated transitions, and analytics charts via Recharts.
- **Informational & Legal Pages:** About, Contact, Privacy Policy, and Terms & Conditions pages.

## NPM Packages Used

### Dependencies

- `@base-ui/react`
- `@fontsource-variable/inter`
- `@fontsource-variable/plus-jakarta-sans`
- `better-auth`
- `class-variance-authority`
- `cn`
- `lucide-react`
- `motion`
- `next`
- `next-themes`
- `react`
- `react-dom`
- `recharts`
- `shadcn`
- `sonner`
- `tw-animate-css`

### Dev Dependencies

- `@tailwindcss/turbopack`
- `@types/node`
- `@types/react`
- `@types/react-dom`
- `eslint`
- `eslint-config-next`
- `tailwindcss`
- `typescript`
