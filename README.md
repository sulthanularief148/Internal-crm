# WebFarm Internal CRM

**Live:** [admin.webfarmtech.com](https://admin.webfarmtech.com) (admin login required)

**The private admin console behind webfarmtech.com: lead pipeline, newsletter subscribers and blog publishing in one Next.js app.**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-mysql2-4479A1?logo=mysql&logoColor=white)

## Overview

WebFarm Internal CRM is a single-operator back office for WebFarm Technovate. The public website's contact and newsletter forms post into this app's API; the team then works each enquiry through a sales pipeline, manages newsletter subscribers with double opt-in, and writes, reviews and publishes blog posts that appear on the marketing site.

It is intentionally an **internal tool**: there is no signup and no public landing page, the root route redirects to the dashboard, and `robots.ts` keeps the whole app out of search engines.

## Key features

**Lead management**
- Public intake endpoint (`POST /api/inquiries`) for the website's project-enquiry form, capturing contact details, project scope, timeline, attachments links and UTM / referral attribution.
- Pipeline statuses (New → Contacted → Qualified → Proposal Sent → Negotiation → Won / Lost), priorities and executive assignment, configured in one place (`src/lib/adminConfig.ts`).
- Lead detail view with a threaded internal-notes log, reminders and a full activity history.
- Overview dashboard with new-lead, open-pipeline, win-rate and subscriber KPIs that deep-link into filtered lists.
- CSV export of the lead list.
- Email notifications via Nodemailer: an internal alert for every new lead and a confirmation email to the customer.

**Newsletter subscribers**
- Public signup endpoint (`POST /api/subscribers`) with GDPR consent capture.
- Double opt-in: a verification email with a one-time token, then a welcome email once confirmed.

**Blog publishing**
- Full blog editor (title, category, summary, banner, SEO keywords, meta description, multi-section body with images).
- Draft-review workflow: drafts wait in a review queue until someone presses **Publish**; publishing moves the draft into the live table in a single transaction and de-duplicates the slug.
- Machine-to-machine API for automated content: an `x-api-key` (`BLOG_API_KEY`, minimum 32 characters, constant-time compared) can create drafts and manage posts but can never read leads or subscribers. See [`docs/blog-automation.md`](docs/blog-automation.md).
- Blog analytics view (per-post views and read logs).

**Security hardening**
- Environment-based admin login with salted **scrypt** password hashes and constant-time comparison.
- Stateless **JWT** sessions (HS256 via `jose`, 12-hour expiry) sent as a Bearer token.
- Per-IP sliding-window rate limiting on login and public intake routes.
- Origin allowlist (CORS) plus a honeypot field on public forms.
- Security headers on every response: HSTS, `X-Frame-Options: DENY`, `nosniff`, strict referrer policy, restrictive Permissions-Policy, and the `X-Powered-By` header removed.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Route Handlers) |
| UI | React 19, Tailwind CSS 4, lucide-react icons |
| Language | TypeScript 5 |
| Database | MySQL via `mysql2/promise` connection pool |
| Auth | JWT (`jose`) + scrypt password hashing (Node `crypto`) |
| Email | Nodemailer (Gmail SMTP transport) |
| Tooling | ESLint 9 (`eslint-config-next`), `tsc --noEmit` type checking |

## Architecture

```
Website forms (webfarmtech.com)          Admin user (browser)          Automation (x-api-key)
        │  POST, CORS allowlist                │  Bearer JWT                   │
        ▼                                      ▼                               ▼
┌──────────────────────────────── Next.js Route Handlers (/api) ────────────────────────────────┐
│ inquiries · subscribers · subscribers/verify · blogs · blogs/drafts · blogs/drafts/publish   │
│ blogs/analytics · auth/login                                                                  │
└───────────────┬───────────────────────────────────────────────┬───────────────────────────────┘
                ▼                                               ▼
        MySQL (leads, subscribers,                       Nodemailer (lead alerts,
        blogs, blog_drafts, blog_analytics)              opt-in and welcome emails)
```

Tables are created on first connection (`CREATE TABLE IF NOT EXISTS`), so a fresh database needs no manual migration step.

## Project structure

```
src/
├── app/
│   ├── api/                 # Route Handlers: auth, inquiries, subscribers, blogs (+ drafts, analytics)
│   ├── dashboard/           # Authenticated admin shell
│   ├── login/               # Admin sign-in page
│   ├── manifest.ts          # PWA manifest
│   └── robots.ts            # Disallow all crawlers
├── components/
│   ├── crm/                 # Overview, leads list/detail, subscribers, blog insights panel
│   ├── layout/              # Sidebar and header
│   └── sections/            # Login form and dashboard container
├── core/
│   ├── database/            # Table definitions and initializer
│   ├── repositories/        # Lead data access
│   └── services/            # Lead business logic (create + notify)
├── lib/                     # db pool, auth, password, rate limit, CORS intake, mail, api key
└── types/                   # Shared CRM types
scripts/
├── migrate.ts               # Creates the core tables explicitly
├── seed.ts                  # Legacy sample-data seeder
└── hash-password.mjs        # Generates ADMIN_PASSWORD_HASH
docs/                        # Blog automation guide and production-readiness audits
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- A MySQL 8 (or compatible) database
- A Gmail account with an App Password, if you want email notifications

### Installation

```bash
git clone https://github.com/sulthanularief148/Internal-crm.git
cd Internal-crm
npm install
```

### Environment variables

Create a `.env` file in the project root (all `.env*` files are git-ignored):

| Variable | Required | Description |
| --- | --- | --- |
| `MYSQL_HOST` | Yes | Database host |
| `MYSQL_USER` | Yes | Database user |
| `MYSQL_PASSWORD` | Yes | Database password |
| `MYSQL_DATABASE` | Yes | Database name |
| `JWT_SECRET` | Yes | Long random string used to sign session tokens |
| `ADMIN_EMAIL` | Yes | The single admin login email |
| `ADMIN_PASSWORD_HASH` | Yes* | scrypt hash from `node scripts/hash-password.mjs '<password>'` (preferred) |
| `ADMIN_PASSWORD` | Yes* | Plain-text alternative to the hash (*one of the two is required) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public site origin; also added to the intake CORS allowlist |
| `PUBLIC_INTAKE_ORIGINS` | Recommended | Comma-separated extra origins allowed to post enquiries and signups |
| `SMTP_USER` | Optional | Gmail address used to send notifications |
| `SMTP_PASS` | Optional | Gmail App Password for `SMTP_USER` |
| `BLOG_API_KEY` | Optional | 32+ character key that enables the blog automation API |
| `PORT` | Optional | Port for the custom `server.js` (defaults to 3000) |

```env
MYSQL_HOST=localhost
MYSQL_USER=crm_user
MYSQL_PASSWORD=change-me
MYSQL_DATABASE=webfarm_crm
JWT_SECRET=replace-with-a-long-random-string
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=<salt>:<hash>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
PUBLIC_INTAKE_ORIGINS=http://localhost:3001
SMTP_USER=you@example.com
SMTP_PASS=your-app-password
BLOG_API_KEY=<64-hex-characters>
```

Generate random values with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Run locally

```bash
npm run dev
```

Open http://localhost:3000. You are redirected to `/login`; sign in with `ADMIN_EMAIL` and the password you hashed.

## Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server (webpack) |
| `npm run build` | Production build (webpack) |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |

`server.js` is an optional custom Node HTTP server wrapper for hosts that need one (`node server.js`).

## API reference (summary)

| Route | Methods | Access |
| --- | --- | --- |
| `/api/auth/login` | POST | Public, rate limited |
| `/api/inquiries` | POST · GET, PATCH | POST public (origin allowlist + rate limit); others need JWT |
| `/api/subscribers` | POST · GET, DELETE | POST public (origin allowlist + rate limit); others need JWT |
| `/api/subscribers/verify` | GET | JWT |
| `/api/blogs` | GET, POST, PATCH, DELETE | JWT or `x-api-key` |
| `/api/blogs/drafts` | GET, DELETE · POST | JWT · POST also accepts `x-api-key` |
| `/api/blogs/drafts/publish` | POST | JWT |
| `/api/blogs/analytics` | GET | JWT |

## Deployment

The project is deployed on **Vercel** (the blog automation guide in `docs/` refers to the Vercel project `internal-crm` and the production admin host `admin.webfarmtech.com`). Add the environment variables above in the Vercel project settings and redeploy. Because the rate limiter is in-memory, limits apply per server instance.

## Project status

`docs/` contains production-readiness audits. The app is built and hardened as a **single-company internal tool**; it is not designed as a multi-tenant SaaS. There is no automated test suite yet.

---

Built by Sulthanul Arief — WebFarm Technovate (https://webfarmtech.com) · https://arief.pro
