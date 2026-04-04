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

| Task | Status | Notes |
|------|--------|-------|
| db-foundation | ⚡ Active | Phase 1 |
| api-types | ⏳ Waiting | Depends: db-foundation |
| auth-setup | ⏳ Waiting | Depends: api-types |
| api-auth | ⏳ Waiting | Depends: auth-setup |
| api-profiles | ⏳ Waiting | Depends: api-types |
| api-booking | ⏳ Waiting | Depends: api-types |
| api-notifications | ⏳ Waiting | Depends: api-types |
| ui-landing | ⏳ Waiting | Depends: api-types |
| ui-auth | ⏳ Waiting | Depends: api-auth |
| ui-explore | ⏳ Waiting | Depends: api-profiles |
| ui-profile | ⏳ Waiting | Depends: api-profiles, api-booking |
| ui-dashboard | ⏳ Waiting | Depends: api-auth, api-booking |
| integration | ⏳ Waiting | Depends: all |

## Current Session

**Phase:** 1 - Foundation
**Active:** db-foundation
**Working on:** Prisma migration + seed
**Next:** api-types, auth-setup (Phase 2)

## Decisions

- **Monorepo** — Turborepo for shared types/db between web and mobile
- **NextAuth v5** — Auth.js v5 beta, best Next.js 15 App Router compatibility
- **Route groups** — (marketing), (auth), (main), (dashboard) for layout separation
- **Server Actions** — Use Next.js Server Actions for forms instead of separate API routes where possible
- **Zod everywhere** — All inputs validated with Zod, shared between client and server
