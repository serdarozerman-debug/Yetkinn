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

**Phase:** Complete — All features shipped + dev server verified
**Dev server:** ✅ Running on http://localhost:3000
**Admin panel:** ✅ http://localhost:3000/admin/applications (login: admin@yetkinn.com / admin123!)
**Verified:** /home (200), /auth/login (200), /admin/applications (302 → login redirect)

### Post-Deployment Fixes (latest session)

| Fix | Files | Notes |
|-----|-------|-------|
| SessionProvider SSG fix | `components/dynamic-providers.tsx`, `components/providers.tsx` | Lazy import via `useEffect` to prevent null-React in build workers |
| Navbar SSG fix | `components/shared/Navbar.tsx`, `components/shared/NavAuthButtons.tsx` | `next/dynamic({ ssr:false })` for auth buttons |
| Route group layouts | `(dashboard)/layout.tsx`, `(main)/layout.tsx` | `force-dynamic` — prevents SSG of auth-dependent pages |
| Auth layout | `(auth)/layout.tsx` | Added `force-dynamic` + fixed syntax error |
| `/auth/error` page | `(auth)/auth/error/page.tsx` | Auto-redirects ADMIN role to `/admin/applications` |
| `not-found.tsx` | `app/not-found.tsx` | Custom 404 with `force-dynamic` |
| Pages Router `_error` | `pages/_error.tsx` | Minimal error page bypasses App Router layout in SSG |
| `@types/react` conflict | `package.json` (root) | Pinned `@types/react@^19.2.14` to overwrite hoisted v18 |
| `typeRoots` | `apps/web/tsconfig.json` | Web app's own `node_modules/@types` takes precedence |
| `serverExternalPackages` | `apps/web/next.config.ts` | Externalize Prisma from SSR bundle |
| `packages/shared/tsconfig.json` | `packages/shared/tsconfig.json` | Scoped to own `src/` — no longer picks up web app files |
| macOS duplicate files | `.gitignore` + deleted | Removed all `* 2.tsx/ts/js` Finder copies |
| `useParams` null-safe | `book/page.tsx`, `analysis/page.tsx`, `review/page.tsx` | `params?.id ?? ""` pattern |
| `useSearchParams` null-safe | `login/page.tsx`, `reset-password/page.tsx` | Optional chaining `searchParams?.get(...)` |

## Decisions

- **Monorepo** — Turborepo for shared types/db between web and mobile
- **NextAuth v5** — Auth.js v5 beta.30 (not beta.25 — types/react@18 conflict)
- **Route groups** — (marketing), (auth), (main), (dashboard) for layout separation
- **SHA256 password hashing** — Used `crypto.createHash` (no bcrypt dependency needed)
- **Zod everywhere** — All inputs validated with Zod, shared between client and server
- **AI analysis fallback** — GPT-4o when OPENAI_API_KEY set, mock analysis otherwise
- **2FA via TOTP** — Compatible with Google Authenticator, Authy; SMS fallback via Netgsm
- **Favorites in localStorage** — No DB model needed for MVP; easy to migrate to Prisma later
- **Corporate B2B** — CORPORATE_ADMIN role gates corporate dashboard; invite flow via email
- **SSG strategy** — Marketing pages static; auth/dashboard/main groups force-dynamic (auth-dependent)
- **SessionProvider pattern** — Lazy imported via useEffect to avoid null-React in Next.js 15 build workers
- **NavAuthButtons** — Separate component loaded with `dynamic({ ssr: false })` from Navbar
