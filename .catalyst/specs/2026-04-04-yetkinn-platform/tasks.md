# Tasks: Yetkinn Platform — P0 Build

## Build DAG

### Phase 1: Foundation (Sequential)
| ID | Agent | Scope | Blocks | Est |
|----|-------|-------|--------|-----|
| db-foundation | alchemist | packages/database/** | api-*, ui-* | 1h |

### Phase 2: Contracts (Sequential)
| ID | Agent | Scope | Depends On | Blocks | Est |
|----|-------|-------|------------|--------|-----|
| api-types | smith | apps/web/src/types/**, apps/web/src/lib/validations/** | db-foundation | api-*, ui-* | 45m |
| auth-setup | smith | apps/web/src/lib/auth.ts, apps/web/auth.ts | api-types | api-auth, ui-auth, ui-dashboard | 45m |

### Phase 3: Parallel Backend (smith × 4)
| ID | Agent | Scope | Reads | Depends On | Est |
|----|-------|-------|-------|------------|-----|
| api-auth | smith-1 | apps/web/src/app/api/auth/**, apps/web/src/app/api/users/** | src/types/**, src/lib/auth.ts | auth-setup | 1.5h |
| api-profiles | smith-2 | apps/web/src/app/api/coaches/**, apps/web/src/app/api/profile/** | src/types/** | api-types | 1.5h |
| api-booking | smith-3 | apps/web/src/app/api/bookings/**, apps/web/src/app/api/sessions/** | src/types/** | api-types | 1.5h |
| api-notifications | smith-4 | apps/web/src/lib/notifications/**, apps/web/src/app/api/notifications/** | src/types/** | api-types | 1h |

### Phase 4: Parallel Frontend (shaper × 5)
| ID | Agent | Scope | Reads | Depends On | Est |
|----|-------|-------|-------|------------|-----|
| ui-landing | shaper-1 | apps/web/src/app/(marketing)/**, apps/web/src/components/marketing/** | src/types/** | api-types | 2h |
| ui-auth | shaper-2 | apps/web/src/app/(auth)/**, apps/web/src/components/auth/** | src/types/** | api-auth | 2h |
| ui-explore | shaper-3 | apps/web/src/app/(main)/explore/**, apps/web/src/components/explore/** | src/types/** | api-profiles | 2h |
| ui-profile | shaper-4 | apps/web/src/app/(main)/coach/**, apps/web/src/components/profile/** | src/types/** | api-profiles, api-booking | 2h |
| ui-dashboard | shaper-5 | apps/web/src/app/(dashboard)/**, apps/web/src/components/dashboard/** | src/types/** | api-auth, api-booking | 2h |

### Phase 5: Integration (Sequential)
| ID | Agent | Scope | Depends On | Est |
|----|-------|-------|------------|-----|
| integration | enforcer | tests/** | all | 1h |

## Dependency Graph

```
db-foundation
    │
    └── api-types ── auth-setup
            │               │
            │           api-auth (smith-1) ──► ui-auth (shaper-2)
            │                                   │
            │                                   └──► ui-dashboard (shaper-5)
            │
            ├── api-profiles (smith-2) ──► ui-explore (shaper-3)
            │                               │
            │                               └──► ui-profile (shaper-4)
            │
            ├── api-booking (smith-3) ──────► ui-profile (shaper-4)
            │                                  └──► ui-dashboard (shaper-5)
            │
            ├── api-notifications (smith-4)
            │
            └── ui-landing (shaper-1)
                        │
                        └── [all] ──► integration
```

## Progress

| Task | Status | Commit | Notes |
|------|--------|--------|-------|
| db-foundation | ✓ Done | 219647a | Prisma schema, migrations, seed data |
| api-types | ✓ Done | 219647a | src/types/api.ts, Zod validations |
| auth-setup | ✓ Done | 219647a | NextAuth v5, JWT, Google OAuth |
| api-auth | ✓ Done | b50992f | /api/users/**, /api/auth/** |
| api-profiles | ✓ Done | b50992f | /api/coaches/**, availability, earnings, clients, packages |
| api-booking | ✓ Done | b50992f | /api/bookings/**, /api/sessions/[id]/analysis |
| api-notifications | ✓ Done | 1216b90 | /api/notifications (GET/PATCH) |
| api-payments | ✓ Done | 1216b90 | /api/payments, /api/admin/payments |
| api-reviews | ✓ Done | 1216b90 | /api/reviews (GET/POST) |
| api-admin | ✓ Done | 1216b90 | /api/admin/users, sessions, reports |
| ui-landing | ✓ Done | 1216b90 | /home with featured coaches, categories, group workshops |
| ui-auth | ✓ Done | b50992f | login, register, onboarding, forgot/reset password, 2FA |
| ui-explore | ✓ Done | b50992f | /explore with filters, /coach/[id], /coach/[id]/book |
| ui-profile | ✓ Done | b50992f | /coach/apply, /profile/edit |
| ui-dashboard | ✓ Done | 1216b90 | All user + coach dashboard pages |
| ui-marketing | ✓ Done | 1216b90 | about, faq, pricing, corporate, blog, contact, legal |
| ui-sessions | ✓ Done | 1216b90 | /sessions/[id]/review, /sessions/[id]/analysis |
| ui-admin | ✓ Done | 1216b90 | users, coaches, sessions, payments, reviews, reports |
| ui-corporate | ✓ Done | 1216b90 | /corporate/dashboard, /corporate/employees |
| integration | ✓ Done | 1216b90 | TypeScript clean, all routes connected |

## Current Session

**Phase:** Complete — All P0 features shipped
**Last commit:** 1216b90 feat: add all missing subpages, admin panels, and coach/client dashboards
**Total:** 45+ pages, 25+ API routes, TypeScript clean

## Decisions

- **Monorepo** — Turborepo for shared types/db between web and mobile
- **NextAuth v5** — Auth.js v5 beta, best Next.js 15 App Router compatibility
- **Route groups** — (marketing), (auth), (main), (dashboard) for layout separation
- **SHA256 password hashing** — Used `crypto.createHash` (no bcrypt dependency needed)
- **Zod everywhere** — All inputs validated with Zod, shared between client and server
- **AI analysis fallback** — GPT-4o when OPENAI_API_KEY set, mock analysis otherwise
- **2FA via TOTP** — Compatible with Google Authenticator, Authy; SMS fallback via Netgsm
- **Favorites in localStorage** — No DB model needed for MVP; easy to migrate to Prisma later
- **Corporate B2B** — CORPORATE_ADMIN role gates corporate dashboard; invite flow via email
