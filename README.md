# Yetkinn — Koçluk ve Mentorluk Platformu

Turkey's first ICF-focused coaching & mentoring marketplace. Inspired by [Hiwell](https://hiwellapp.com)'s proven UX model, adapted for the coaching/mentoring ecosystem.

> **Status:** Full platform implemented — 45+ pages, 25+ API routes, AI session analysis, 2FA, corporate B2B.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo |
| Web | Next.js 15 (App Router) + TypeScript + Tailwind CSS |
| Mobile | Expo SDK 52 + React Native + NativeWind |
| Database | PostgreSQL 16 + Prisma ORM |
| Auth | NextAuth.js v5 (JWT + Google OAuth) |
| 2FA | TOTP (Google Authenticator / Authy) |
| State | Zustand + TanStack Query |
| Payments (TR) | iyzico |
| Payments (Global) | Stripe |
| Video Sessions | Google Meet API + Zoom API |
| AI Analysis | OpenAI GPT-4o (graceful fallback) |
| Push Notifications | Firebase Cloud Messaging |
| Email | SendGrid |
| SMS | Netgsm (Turkey) |
| Storage | AWS S3 |
| Hosting | Vercel (web) + EAS (mobile) |

---

## Prerequisites

- **Node.js** 20+ (`node --version`)
- **npm** 10+ (`npm --version`)
- **PostgreSQL** 16 running locally (`brew install postgresql@16`)

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/your-org/yetkinn.git
cd yetkinn
npm install
```

### 2. Environment Setup

```bash
cp apps/web/.env.local.example apps/web/.env.local
```

Edit `apps/web/.env.local` and fill in:

```env
# Required
DATABASE_URL="postgresql://<user>@localhost:5432/yetkinn"
DIRECT_URL="postgresql://<user>@localhost:5432/yetkinn"
NEXTAUTH_SECRET="<run: openssl rand -base64 32>"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional for local dev (leave empty to skip)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
SENDGRID_API_KEY=""
OPENAI_API_KEY=""     # AI session analysis (graceful fallback if empty)
```

### 3. Database Setup

```bash
# Create database
createdb yetkinn

# Generate Prisma client
cd packages/database
npx prisma migrate dev --name init

# Seed with test data
npm run db:seed

cd ../..
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Test Credentials

After seeding:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@yetkinn.com | admin123! |
| Coach (PCC) | dr.mehmet@yetkinn.com | coach123! |
| Mentor | ayse.mentor@yetkinn.com | mentor123! |
| User | elif@example.com | user123! |

---

## Project Structure

```
yetkinn/
├── apps/
│   ├── web/                    # Next.js 15 web app
│   │   ├── src/app/
│   │   │   ├── (marketing)/    # Landing, about, FAQ, pricing, corporate, blog, contact, legal
│   │   │   ├── (auth)/         # Login, register, onboarding, forgot/reset password, 2FA
│   │   │   ├── (main)/         # Explore, coach profiles, booking, session review, AI analysis
│   │   │   ├── (dashboard)/    # User & coach dashboards + corporate B2B panel
│   │   │   ├── admin/          # Full admin panel (users, coaches, sessions, payments, reports)
│   │   │   └── api/            # 25+ API routes
│   │   ├── src/lib/
│   │   │   ├── auth/           # NextAuth config
│   │   │   ├── validations/    # Zod schemas
│   │   │   ├── utils/          # API helpers, commission calc
│   │   │   └── notifications/  # Email, SMS, push
│   │   └── src/components/     # Shared UI components
│   └── mobile/                 # Expo React Native app
├── packages/
│   ├── database/               # Prisma schema + client
│   └── shared/                 # Shared types & utilities
└── .catalyst/
    └── specs/                  # Catalyst agent specs & docs
```

---

## Key Pages

### Marketing & Public

| URL | Description |
|-----|-------------|
| `/home` | Landing page — featured coaches, categories, group workshops |
| `/about` | Platform story, mission, ICF focus, team |
| `/explore` | Coach/mentor search with advanced filters |
| `/coach/[id]` | Public coach/mentor profile |
| `/coach/[id]/book` | 3-step session booking flow |
| `/coach/apply` | Coach/mentor application form |
| `/pricing` | Session prices, packages, coach subscription plans |
| `/corporate` | B2B landing with ROI stats and demo request |
| `/blog` | Content library with expert articles |
| `/blog/[slug]` | Article detail with author CTA |
| `/faq` | Accordion FAQ — General, Payment, Coach, Sessions, Privacy |
| `/contact` | Contact form + support info |
| `/privacy` | KVKK/GDPR privacy policy |
| `/terms` | Terms of service |

### Auth

| URL | Description |
|-----|-------------|
| `/auth/login` | Login (email + Google OAuth) |
| `/auth/register` | Registration (user/coach/mentor) |
| `/auth/onboarding` | 3-step preference questionnaire |
| `/auth/forgot-password` | Email-based password reset request |
| `/auth/reset-password` | Token-based password reset form |
| `/auth/two-factor/setup` | TOTP 2FA setup (Google Authenticator / Authy) |

### User (Coachee) Dashboard

| URL | Description |
|-----|-------------|
| `/dashboard` | Personal dashboard with upcoming sessions |
| `/dashboard/sessions` | Sessions list (upcoming + past) |
| `/dashboard/messages` | In-platform messaging |
| `/dashboard/payments` | Payment history + invoice download |
| `/dashboard/favorites` | Favorited coaches |
| `/dashboard/notifications` | Notifications with read/unread filter |
| `/dashboard/settings` | Account settings, notifications, 2FA, password |
| `/profile/edit` | Profile + coach/mentor info edit |

### Coach / Mentor Dashboard

| URL | Description |
|-----|-------------|
| `/dashboard/earnings` | Earnings report — monthly chart + session breakdown |
| `/dashboard/availability` | Weekly availability calendar editor |
| `/dashboard/reviews` | All reviews received + respond feature |
| `/dashboard/clients` | Client list with session history |
| `/dashboard/packages` | Create/manage multi-session packages |
| `/dashboard/icf` | ICF session proof tracker + PDF export |

### Session Pages

| URL | Description |
|-----|-------------|
| `/sessions/[id]/review` | Post-session star rating + comment |
| `/sessions/[id]/analysis` | AI-powered session analysis (GPT-4o + fallback) |

### Admin Panel

| URL | Description |
|-----|-------------|
| `/admin/applications` | Approve/reject coach/mentor applications |
| `/admin/users` | User management — search, filter, suspend |
| `/admin/coaches` | Approved coach list with ICF/rating stats |
| `/admin/sessions` | All sessions with status filter |
| `/admin/payments` | Payment transactions with status filter |
| `/admin/reviews` | Review moderation — hide/show |
| `/admin/reports` | Platform KPIs, growth metrics, top coaches |

### Corporate B2B

| URL | Description |
|-----|-------------|
| `/corporate/dashboard` | Budget usage, employee list, contract info |
| `/corporate/employees` | Add/remove employees, allocate coaching budgets |

---

## API Routes

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Register new user |
| GET/PATCH | `/api/users/me` | Current user profile |
| POST | `/api/onboarding` | Save onboarding answers |
| POST | `/api/auth/forgot-password` | Send password reset email (SendGrid) |
| POST | `/api/auth/reset-password` | Reset password via token |

### Coaches & Profiles

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/coaches` | Search/filter coaches with pagination |
| GET | `/api/coaches/[id]` | Coach detail + reviews + packages |
| POST | `/api/coaches/apply` | Coach/mentor application |
| GET | `/api/coaches/icf-stats` | ICF progress stats |
| GET/PATCH | `/api/coaches/availability` | Weekly availability schedule |
| GET | `/api/coaches/earnings` | Earnings report (period: month/year/all) |
| GET | `/api/coaches/clients` | Coach's unique client list with session stats |
| GET/POST/DELETE | `/api/coaches/packages` | Multi-session package CRUD |

### Bookings & Sessions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/bookings` | List/create bookings |
| PATCH/DELETE | `/api/bookings/[id]` | Reschedule/cancel booking |
| POST | `/api/sessions/[id]/analysis` | AI session analysis (GPT-4o + fallback) |

### Reviews & Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/reviews` | Coach reviews list / submit post-session review |
| GET | `/api/payments` | User payment history |

### Messaging & Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/messages` | Conversations + send message |
| GET/PATCH | `/api/notifications` | Notification list + mark as read |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/PATCH | `/api/admin/applications` | Manage coach/mentor applications |
| GET | `/api/admin/stats` | Platform statistics (legacy) |
| GET/PATCH | `/api/admin/users` | User list + suspend/activate |
| GET | `/api/admin/sessions` | All sessions with status filter |
| GET | `/api/admin/payments` | All payments with status filter |
| GET | `/api/admin/reports` | KPIs, growth metrics, top coaches |

---

## Development Commands

```bash
# Start all apps
npm run dev

# Type check
npm run typecheck

# Lint
npm run lint

# Database
npm run db:generate    # Regenerate Prisma client
npm run db:migrate     # Run migrations
npm run db:studio      # Open Prisma Studio (GUI)

# Build
npm run build
```

---

## Agent System (Catalyst)

This project uses the **Catalyst Agent Framework** for AI-assisted development.

Agents are defined in `.claude/agents/`:

| Category | Agents |
|----------|--------|
| Orchestrators | Catalyst, Forge-Master, Arbiter |
| Research | Oracle, Seer, Scout, Surveyor, Scribe |
| Builders | Forger, Smith, Shaper, Alchemist, Necromancer |
| Guardians | Enforcer, Sentinel, Inquisitor, Watcher |

See `AGENTS.md` for the full registry and parallel execution strategy.

Specs are in `.catalyst/specs/2026-04-04-yetkinn-platform/`.

---

## Hiwell-Inspired UX Patterns

This platform imitates Hiwell's proven marketplace model:

1. **Onboarding-first** — questionnaire before showing coaches
2. **Free intro session** — 15-min compatibility call before committing
3. **Algorithm matching** — questionnaire answers drive recommendations
4. **Package pricing** — single session + 4/8/12 session bundles with discounts
5. **Trust signals** — ICF verification badges, review counts, session hours
6. **Privacy emphasis** — session content never shared
7. **B2C + B2B** — individual users and corporate accounts
8. **Content library** — Blog articles by certified coaches (Hiwell-style)
9. **Group workshops** — Featured group trainings on homepage
10. **AI insights** — Post-session AI analysis for both coach and client

---

## AI Session Analysis

After completing a session, both coach and client can request an AI-generated analysis at `/sessions/[id]/analysis`.

- **Coach view:** effectiveness score, client engagement analysis, follow-up topics, development tips
- **Client view:** key takeaways, action items, progress summary, next session suggestions
- **Provider:** OpenAI GPT-4o via `OPENAI_API_KEY` env var
- **Fallback:** Graceful mock analysis when API key is not set (dev-friendly)

---

## Environment Variables Reference

See `.env.example` for the full list with descriptions.

---

## License

Private — All rights reserved.
