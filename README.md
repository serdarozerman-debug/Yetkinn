# Yetkinn — Koçluk ve Mentorluk Platformu

Turkey's first ICF-focused coaching & mentoring marketplace. Inspired by [Hiwell](https://hiwellapp.com)'s proven UX model, adapted for the coaching/mentoring ecosystem.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo |
| Web | Next.js 15 (App Router) + TypeScript + Tailwind CSS |
| Mobile | Expo SDK 52 + React Native + NativeWind |
| Database | PostgreSQL 16 + Prisma ORM |
| Auth | NextAuth.js v5 (JWT + Google OAuth) |
| State | Zustand + TanStack Query |
| Payments (TR) | iyzico |
| Payments (Global) | Stripe |
| Video Sessions | Google Meet API + Zoom API |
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
│   │   │   ├── (marketing)/    # Landing, about, FAQ
│   │   │   ├── (auth)/         # Login, register, onboarding
│   │   │   ├── (main)/         # Explore, coach profiles, booking
│   │   │   ├── (dashboard)/    # User & coach dashboards
│   │   │   ├── admin/          # Admin panel
│   │   │   └── api/            # API routes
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

| URL | Description |
|-----|-------------|
| `/home` | Marketing landing page |
| `/explore` | Coach/mentor search with filters |
| `/coach/[id]` | Public coach/mentor profile |
| `/coach/[id]/book` | Session booking flow |
| `/coach/apply` | Coach/mentor application form |
| `/auth/login` | Login (email + Google OAuth) |
| `/auth/register` | Registration (user/coach/mentor) |
| `/auth/onboarding` | 3-step preference questionnaire |
| `/dashboard` | Personal dashboard |
| `/dashboard/sessions` | Sessions list (upcoming + past) |
| `/dashboard/messages` | In-platform messaging |
| `/dashboard/icf` | ICF session tracker (coaches only) |
| `/profile/edit` | Profile settings |
| `/admin/applications` | Admin — approve/reject applications |

---

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Register new user |
| GET/PATCH | `/api/users/me` | Current user profile |
| GET | `/api/coaches` | Search/filter coaches with pagination |
| GET | `/api/coaches/[id]` | Coach detail + reviews + packages |
| POST | `/api/coaches/apply` | Coach/mentor application |
| GET | `/api/coaches/icf-stats` | ICF progress stats |
| GET/POST | `/api/bookings` | List/create bookings |
| PATCH/DELETE | `/api/bookings/[id]` | Reschedule/cancel booking |
| GET/POST | `/api/messages` | Conversations + send message |
| POST | `/api/onboarding` | Save onboarding answers |
| GET/PATCH | `/api/admin/applications` | Manage applications |
| GET | `/api/admin/stats` | Platform statistics |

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

---

## Environment Variables Reference

See `.env.example` for the full list with descriptions.

---

## License

Private — All rights reserved.
