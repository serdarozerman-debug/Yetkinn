# Research: Yetkinn Platform
[Date: 2026-04-04]

## Source Documents

- `01_project_charter.md` — Business vision, market analysis, revenue model, risks
- `02_prd.md` — Full product requirements, user journeys, data models, acceptance criteria

---

## Market Analysis

### Problem
- Existing psychology marketplaces (Hiwell) do not accept coaches/mentors
- No structured digital platform for coaching/mentoring in Turkey
- Manual ICF session tracking is painful for coaches seeking higher certifications

### Target Market
- **Primary:** Turkey — growing demand for coaching/mentoring, no structured digital platform
- **Secondary:** Global — Turkish diaspora, then English-language expansion

### Market Segments
- Individual professionals (career development, leadership)
- Entrepreneurs (business mentoring, startup coaching)
- Students and new graduates (career mentoring)
- Corporate companies (employee development programs)
- Life coaching seekers (personal transformation, wellness)

### Competitive Analysis

| Platform | Focus | Yetkinn Advantage |
|----------|-------|-------------------|
| Hiwell | Online psychology | Does not accept coaches/mentors — Yetkinn fills this gap |
| Clarity.fm | Expert consulting (per minute) | Session-based, long-term relationship focus |
| BetterUp | Corporate coaching | Individual + Corporate hybrid model |
| Superpeer | General content creators | ICF certification-focused quality assurance |
| MentorCruise | Technical mentoring | All domains covered |

---

## Revenue Model

| Source | Description |
|--------|-------------|
| Session commission | Platform commission per completed session (15-30% industry standard) |
| Coach/Mentor monthly subscription | Monthly fee for platform presence |
| Session packages | Discounted bundles (4/8/12 sessions) |
| B2B corporate packages | Custom employee development programs |
| Premium features (future) | Advanced analytics, featured placement |

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Insufficient coach/mentor supply | Medium | High | ICF partnerships, early-adopter advantages |
| Low user demand | Medium | High | Digital marketing, SEO, free intro session |
| Video quality issues | Low | Medium | Google Meet/Zoom (proven infrastructure) |
| Competitive pressure | Medium | Medium | ICF niche differentiation, local market advantage |
| Payment issues | Low | High | Reliable payment infra (iyzico/Stripe), escrow |
| KVKK/GDPR compliance | Low | High | Legal consulting before launch, privacy-by-design |
| Coach quality control | Medium | High | ICF certification requirement, user review system |
| Technical scaling | Low | Medium | Cloud-native, microservices approach |

---

## Technical Decisions

### Why Turborepo Monorepo?
- Shared types between web and mobile (`@yetkinn/shared`)
- Shared Prisma client (`@yetkinn/database`)
- Parallel builds with caching
- Single repository for all code

### Why Next.js 15 App Router?
- Server Components for SEO (critical for coach/mentor discovery)
- Built-in API routes (reduces external backend complexity at launch)
- Incremental Static Regeneration for coach/mentor profiles
- Excellent TypeScript support

### Why Expo + React Native?
- Cross-platform iOS + Android from single codebase
- Expo EAS for cloud builds (no Mac required for Android)
- Expo Router for file-based routing (mirrors Next.js App Router pattern)
- NativeWind for Tailwind-compatible mobile styling

### Why PostgreSQL + Prisma?
- Complex relational data (sessions, packages, payments, reviews)
- ACID transactions for payment flows
- Prisma type-safety throughout the codebase
- Easy migrations for iterative development

### Why iyzico + Stripe?
- iyzico: Turkish market, local payment methods (credit cards, bank transfers)
- Stripe: International expansion, multi-currency, robust webhook system
- No single vendor lock-in

### Why Google Meet + Zoom (not custom video)?
- Proven infrastructure — no video quality risk
- Coaches already have accounts
- Faster time to market
- No infrastructure cost

---

## Compliance Requirements

- **KVKK** (Turkey Personal Data Protection Law) — User data processing
- **GDPR** — European users' data protection
- **ICF Ethics** — Coaching standards compliance
- **Law 6502** (Consumer Protection) — Distance service sales
- **E-Commerce Law (6563)** — E-commerce platform obligations
- **Payment Services Regulation** — Commission and payment mediation licenses
- **Tax Regulations** — Coach/mentor income declaration, platform withholding obligations

---

## Growth Roadmap

| Phase | Scope |
|-------|-------|
| Phase 1 | Turkey market — individual coaching/mentoring |
| Phase 2 | B2B corporate solutions |
| Phase 3 | International expansion (English, German, Arabic) |
| Phase 4 | Group coaching/mentoring, workshops |
| Phase 5 | AI-powered matching algorithm, content library, certification programs |
| Phase 6 | ICF-accredited coaching/mentoring training academy |
