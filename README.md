# RentLux – Next.js Car Rental App

[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)
[![Deploy to Vercel](https://github.com/OWNER/REPO/actions/workflows/deploy-vercel.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/deploy-vercel.yml)
[![Firebase Rules](https://github.com/OWNER/REPO/actions/workflows/firebase-rules.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/firebase-rules.yml)

A production-ready car rental application built with Next.js (App Router), Firebase (Auth + Firestore), Tailwind, Redux Toolkit, and modern UI.

## Live Demo

- Production: https://your-domain.com
- Demo credentials: `demo@rentlux.test` / `demo1234` (read-only)

## Features

- Firebase Authentication (email/password, email verification)
- Firestore-backed data for cars, bookings, and user profiles
- Real-time updates for bookings
- Protected routes (HOC) with redirect and loading states
- Booking workflow with status lifecycle and notifications (EmailJS/Cloud Function)
- Reviews & ratings with moderation flags and category breakdowns
- PDF/ICS export for bookings
- PWA support (manifest) and SEO tags

## Tech Stack

- Next.js 14, React 18, TypeScript
- Firebase: Auth, Firestore, Storage (optional)
- Redux Toolkit
- Tailwind CSS, shadcn/ui patterns
- framer-motion, lucide-react, react-hook-form, zod

## Getting Started

```bash
npm i
npm run dev
```

### Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
NEXT_PUBLIC_EMAIL_FUNCTION_URL=
NEXT_PUBLIC_GA_ID=
```

## Deployment

- Vercel: connect repo, add env variables, push to `main` for production; PRs create preview URLs.
- Firebase security rules: auto-deployed by GitHub Actions on changes.

## API (Firestore Collections)

- `cars`:
  - GET list: Firestore query (category, available, createdAt)
- `bookings`:
  - User-scoped CRUD; status transitions: pending → confirmed → active → completed/cancelled
- `users`:
  - Profile CRUD per authenticated user
- `reviews`:
  - Create review (after booking), list per car, flag moderation

Rules are in `firestore.rules`; indexes in `firestore.indexes.json`.

## Contributing

1. Fork and create a feature branch
2. `npm i` then `npm run dev`
3. Lint and typecheck: `npm run lint`, `npx tsc --noEmit`
4. Open PR; CI runs checks and creates preview deployment

## Troubleshooting

- Auth domain not authorized: Add your domain in Firebase Auth settings
- Firestore permission denied: Verify rules and user authentication
- Env not loading: ensure `.env.local` exists and restart dev server
- Vercel preview fails: check `VERCEL_TOKEN` and NEXT_PUBLIC_* secrets in GitHub
- Email not sent: validate EmailJS keys or Cloud Function URL

## Performance & SEO

- Next.js SEO: `app/head.tsx`
- Images: Next Image with remotePatterns in `next.config.js`
- Loading UX: skeletons already implemented in listing and dynamic pages
- Analytics: Google Analytics via `NEXT_PUBLIC_GA_ID`
- PWA: `public/manifest.json`; add icons at `public/icons`
