---
spec: 2026-04-04-yetkinn-platform
status: in-progress
domain: platform
provides:
  - Coaching and mentoring marketplace (web + mobile)
  - ICF-certified coach/mentor matching
  - Session booking and video management
  - Payment processing (iyzico + Stripe)
  - ICF session proof management
  - B2C and B2B capabilities
requires: []
affects:
  - auth
  - profiles
  - booking
  - payments
  - sessions
  - notifications
  - admin
  - b2b
patterns_established: []
key_files:
  - packages/database/prisma/schema.prisma
  - packages/shared/src/index.ts
  - apps/web/src/app/layout.tsx
  - apps/mobile/src/app/_layout.tsx
key_decisions:
  - Turborepo monorepo (web + mobile + shared packages)
  - Next.js 15 App Router for web
  - Expo SDK 52 + React Native for mobile
  - PostgreSQL + Prisma ORM for database
  - iyzico (Turkey) + Stripe (international) for payments
  - Google Meet + Zoom API for video sessions (no custom video infra)
  - NativeWind for mobile styling (Tailwind-compatible)
---

# Yetkinn.com — Platform Specification

## Overview

Yetkinn.com is a Turkey-based, globally scalable coaching and mentoring marketplace. It connects ICF-certified coaches and experienced mentors with individuals and organizations seeking personal and professional development. The platform brings the proven marketplace model (similar to Hiwell for psychology) to the coaching/mentoring ecosystem.

**Key differentiators:**
- ICF certification-focused quality standard
- Session records usable as proof for ICF higher certification applications
- Hiwell-style proven UX (matching algorithm, intro session, package system)
- Turkey market focus with global scaling path
- B2C + B2B hybrid revenue model

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo |
| Web Frontend | Next.js 15 (App Router) + TypeScript |
| Mobile | Expo SDK 52 + React Native |
| Styling (Web) | Tailwind CSS + Radix UI |
| Styling (Mobile) | NativeWind |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js v5 (JWT + OAuth) |
| State | Zustand + TanStack Query |
| Payments (TR) | iyzico |
| Payments (Global) | Stripe |
| Video | Google Meet API + Zoom API |
| Push Notifications | Firebase Cloud Messaging |
| Email | SendGrid / AWS SES |
| SMS | Netgsm (Turkey) |
| Storage | AWS S3 |
| Analytics | Google Analytics + Mixpanel |
| Error Tracking | Sentry |
| Hosting | Vercel (web) + EAS (mobile) |

---

## User Roles

| Role | Description |
|------|-------------|
| `USER` | Individual seeking coaching/mentoring |
| `COACH` | ICF-certified coach |
| `MENTOR` | Experienced professional mentor |
| `ADMIN` | Platform administrator |
| `CORPORATE_ADMIN` | B2B company account manager |

---

## P0 Features (Launch Requirements)

### AUTH — Authentication & Authorization
- AUTH-01: Email + password registration/login
- AUTH-02: Google OAuth
- AUTH-03: Apple ID (mobile)
- AUTH-04: Phone number verification (SMS OTP)
- AUTH-05: Password reset flow
- AUTH-07: Role-based authorization

### PROF — Profile Management
- PROF-01: User profile create/edit
- PROF-02: Coach/Mentor public profile page
- PROF-03: Profile photo upload
- PROF-05: Specialization selection (multiple)
- PROF-06: ICF certificate level display (ACC/PCC/MCC)
- PROF-07: Reviews display on profile
- PROF-08: Availability calendar management
- PROF-09: Language and location info
- PROF-10: Session price setting (coach/mentor)

### MATCH — Matching & Search
- MATCH-01: Onboarding questionnaire
- MATCH-02: Algorithm-based coach/mentor recommendations
- MATCH-03: Advanced filtering (area, price, language, ICF level, rating, availability)
- MATCH-04: Search (name, specialization, keyword)

### BOOK — Booking & Calendar
- BOOK-01: View coach/mentor available slots
- BOOK-02: Date/time selection
- BOOK-03: Single session or package selection
- BOOK-04: Booking confirmation screen
- BOOK-05: Google Calendar integration
- BOOK-06: Session reminders (push, email, SMS — 24h, 1h, 15min before)
- BOOK-07: Cancellation flow (policy-based)
- BOOK-08: Reschedule session
- BOOK-10: Timezone management

### VID — Video Session Management
- VID-01: Google Meet link creation and sharing
- VID-02: Zoom link creation and sharing
- VID-03: Session start button (from platform)
- VID-04: Session duration tracking
- VID-05: Session status update (started, ended, cancelled)

### PAY — Payment System
- PAY-01: Credit/debit card payment
- PAY-02: Session commission calculation and deduction
- PAY-03: Coach/Mentor monthly subscription payment
- PAY-04: Package purchase with discount
- PAY-05: Automatic payout to coach/mentor (weekly/monthly)
- PAY-06: Refund processing (policy-based automatic)
- PAY-07: Invoice generation

### REV — Review & Feedback
- REV-01: Post-session mutual review (1-5 stars)
- REV-02: Written comment
- REV-03: Reviews displayed on profile
- REV-04: Fake review prevention (only after real session)
- REV-05: Report inappropriate review

### ICF — ICF Session Proof Management
- ICF-01: Automatic recording of completed sessions
- ICF-02: ICF session counter (total hours)
- ICF-03: ICF session report export (PDF)

### MSG — Messaging & Notifications
- MSG-01: In-platform messaging between coach/mentor and user
- MSG-02: Push notifications (mobile)
- MSG-03: Email notifications
- MSG-04: SMS notifications (critical)
- MSG-05: Notification preferences management

### ADM — Admin Panel
- ADM-01: Coach/Mentor application management (approve/reject)
- ADM-02: ICF certificate verification interface
- ADM-03: User management
- ADM-04: Session and revenue statistics dashboard
- ADM-05: Complaint and dispute management
- ADM-07: Commission rate management
- ADM-08: Subscription plan management
- ADM-09: Reporting and analytics

---

## Data Models (Summary)

Core entities defined in `packages/database/prisma/schema.prisma`:

- **User** — All platform users with role-based access
- **OAuthAccount** — Google/Apple OAuth connections
- **CoachMentorProfile** — Extended profile for coaches/mentors
- **Session** — Individual coaching/mentoring sessions
- **Package** — Multi-session packages (4/8/12 sessions)
- **Booking** — Session reservation with payment link
- **Payment** — Payment records (iyzico/Stripe)
- **Subscription** — Monthly coach/mentor platform subscriptions
- **Review** — Post-session bidirectional reviews
- **CorporateAccount** — B2B company accounts
- **CorporateEmployee** — B2B employee-company linkage
- **Message** — In-platform messaging
- **Notification** — Multi-channel notification records

---

## User Journeys

### Individual User (Coachee/Mentee)
1. Register (email/Google/Apple) → Onboarding questionnaire
2. Algorithm suggests 5-10 coaches/mentors → Browse profiles
3. Optional: Free 15-min intro session
4. Book session → Payment → Calendar invite
5. Session via Google Meet/Zoom link
6. Post-session mutual review → Next session suggestion

### Coach/Mentor
1. Apply → ICF certificate upload → Admin verification (48h)
2. Profile setup → Pricing → Availability calendar
3. Monthly subscription activation → Visible in search
4. Accept/decline bookings → Manage calendar → Session notes
5. ICF session counter auto-updates → Weekly payout

### Corporate (B2B)
1. Corporate registration → Needs assessment form
2. Custom offer → Contract signing (e-signature)
3. Admin panel: employee management, budget allocation, approved coach pool
4. Employees book from approved coaches → Company billing
5. Usage + satisfaction reports

---

## Cancellation Policy

| Scenario | Refund |
|----------|--------|
| Cancel 24h+ before | 100% refund |
| Cancel < 24h | 50% refund |
| No-show (user) | No refund, coach paid |
| No-show (coach) | Full refund to user |

---

## Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| Page load time | < 2s (first), < 1s (subsequent) |
| API response time | < 200ms (p95) |
| Concurrent users | 10,000+ |
| Uptime | 99.9% |
| Database query | < 100ms (p95) |
| Security | TLS 1.3, AES-256, PCI DSS (payments) |
| Compliance | KVKK, GDPR |

---

## Acceptance Criteria

| Criteria | Condition |
|----------|-----------|
| Registration flow | Complete in < 2 minutes |
| Matching | Minimum 3 coaches/mentors suggested after onboarding |
| Booking | Complete in 3 steps |
| Video link | Available 5 min before session |
| Payment | Complete in < 10 seconds |
| Reminders | Sent on time (24h, 1h, 15min) |
| ICF record | Every completed session auto-added to ICF counter |
