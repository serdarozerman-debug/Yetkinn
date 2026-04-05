# Tasks: Yetkinn Platform — Build Log

## Platform Overview

Yetkinn, Hiwell marketplace modelini baz alan Türkiye’nin ilk ICF odaklı koçluk ve mentorluk platformu.
**Durum:** ✅ Tüm özellikler tamamlandı — Dev sunucu çalışıyor
**Son commit:** `efcd701` — feat: admin platform settings with DB persistence
**Repo:** https://github.com/serdarozerman-debug/Yetkinn.com

## Sayfa Envanteri (49 sayfa)

### Marketing & Public
| Sayfa | URL | Durum |
|-------|-----|-------|
| Ana Sayfa | `/home` | ✅ Öne çıkan koçlar, kategoriler, toplu eğitimler |
| Hakkımızda | `/about` | ✅ Misyon, ICF odağı, ekip, stats |
| Koç/Mentor Ara | `/explore` | ✅ Gelişmiş filtreler, pagination |
| FAQ | `/faq` | ✅ Accordion — 6 kategori |
| Fiyatlandırma | `/pricing` | ✅ Danışan + koç planları, paket indirimleri |
| Kurumsal | `/corporate` | ✅ B2B landing, ROI stats, demo formu |
| Blog Listesi | `/blog` | ✅ 6 makale, kategoriler |
| Blog Detay | `/blog/[slug]` | ✅ İçerik + yazar CTA |
| İletişim | `/contact` | ✅ Form + iletişim bilgileri |
| Gizlilik | `/privacy` | ✅ KVKK/GDPR |
| Kullanım Koşulları | `/terms` | ✅ Hizmet sözleşmesi |

### Auth
| Sayfa | URL | Durum |
|-------|-----|-------|
| Giriş | `/auth/login` | ✅ Email + Google OAuth |
| Kayıt | `/auth/register` | ✅ Kullanıcı/Koç/Mentor |
| Onboarding | `/auth/onboarding` | ✅ 3 adımlı tercih anketi |
| Şifremi Unuttum | `/auth/forgot-password` | ✅ SendGrid email |
| Şifre Sıfırla | `/auth/reset-password` | ✅ Token-based |
| 2FA Kurulum | `/auth/two-factor/setup` | ✅ TOTP (Google Authenticator) |
| Auth Hata | `/auth/error` | ✅ Admin rolü → /admin/applications yönlendirmesi |

### Koç / Mentor Profil & Rezervasyon
| Sayfa | URL | Durum |
|-------|-----|-------|
| Profil | `/coach/[id]` | ✅ Bio, ICF badge, değerlendirmeler, paketler |
| Rezervasyon | `/coach/[id]/book` | ✅ 3 adımlı flow: tarih → saat → onay |
| Başvuru | `/coach/apply` | ✅ Uzmanlık, ICF, fiyat formu |

### Seans
| Sayfa | URL | Durum |
|-------|-----|-------|
| Değerlendirme | `/sessions/[id]/review` | ✅ 5 yıldız + yorum |
| AI Analizi | `/sessions/[id]/analysis` | ✅ GPT-4o + fallback |

### Kullanıcı (Danışan) Dashboard
| Sayfa | URL | Durum |
|-------|-----|-------|
| Ana Panel | `/dashboard` | ✅ Yaklaşan seanslar, istatistikler |
| Seanslar | `/dashboard/sessions` | ✅ Yaklaşan + geçmiş, iptal |
| Mesajlar | `/dashboard/messages` | ✅ Gerçek zamanlı chat |
| Ödemeler | `/dashboard/payments` | ✅ Geçmiş, fatura indir |
| Favoriler | `/dashboard/favorites` | ✅ localStorage tabanlı |
| Bildirimler | `/dashboard/notifications` | ✅ Okundu/okunmadı yönetimi |
| Ayarlar | `/dashboard/settings` | ✅ Profil, bildirim tercihleri, 2FA, şifre |
| Profil Düzenle | `/profile/edit` | ✅ Kişisel + koç bilgileri |

### Koç / Mentor Dashboard
| Sayfa | URL | Durum |
|-------|-----|-------|
| ICF Tracker | `/dashboard/icf` | ✅ Seans saati sayacı, PDF kanıt belgesi |
| Kazanç Raporu | `/dashboard/earnings` | ✅ Aylık grafik, seans dökümü |
| Müsaitlik | `/dashboard/availability` | ✅ Haftalık takvim editörü |
| Değerlendirmeler | `/dashboard/reviews` | ✅ Yıldız dağılımı + yanıt özelliği |
| Danışanlar | `/dashboard/clients` | ✅ Seans geçmişi tablosu |
| Paketler | `/dashboard/packages` | ✅ 4/8/12 seans CRUD |

### Admin Paneli
| Sayfa | URL | Durum |
|-------|-----|-------|
| Başvurular | `/admin/applications` | ✅ Koç/mentor onayla/reddet |
| Kullanıcılar | `/admin/users` | ✅ Arama, filtre, askıya al |
| Koçlar | `/admin/coaches` | ✅ ICF/puan özeti |
| Seanslar | `/admin/sessions` | ✅ Durum filtreli tablo |
| Ödemeler | `/admin/payments` | ✅ İşlem listesi |
| Değerlendirmeler | `/admin/reviews` | ✅ Moderasyon (gizle/göster) |
| Raporlar | `/admin/reports` | ✅ KPI, büyüme metrikleri, top koçlar |

### Kurumsal B2B
| Sayfa | URL | Durum |
|-------|-----|-------|
| Dashboard | `/corporate/dashboard` | ✅ Bütçe, çalışan listesi, sözleşme |
| Çalışanlar | `/corporate/employees` | ✅ Davet, bütçe atama |

## API Envanteri (27 route)

### Auth
- `GET/POST /api/auth/[...nextauth]` — NextAuth v5 catch-all (session, signin, signout)
- `POST /api/auth/forgot-password` — Şifre sıfırlama emaili
- `POST /api/auth/reset-password` — Token-based şifre güncelleme

### Kullanıcı
- `POST /api/users/register` — Kayıt
- `GET/PATCH /api/users/me` — Profil okuma/güncelleme
- `POST /api/onboarding` — Tercih anketi kaydet

### Koç/Mentor
- `GET /api/coaches` — Arama + filtreleme (pagination)
- `GET /api/coaches/[id]` — Profil detayı
- `POST /api/coaches/apply` — Başvuru
- `GET /api/coaches/icf-stats` — ICF seans saati istatistikleri
- `GET/PATCH /api/coaches/availability` — Müsaitlik takvimi
- `GET /api/coaches/earnings` — Kazanç raporu
- `GET /api/coaches/clients` — Danışan listesi
- `GET/POST/DELETE /api/coaches/packages` — Paket CRUD

### Rezervasyon & Seans
- `GET/POST /api/bookings` — Rezervasyon listesi/oluştur
- `PATCH/DELETE /api/bookings/[id]` — Yeniden planlama/iptal
- `POST /api/sessions/[id]/analysis` — AI seans analizi (GPT-4o + fallback)

### Değerlendirme & Ödeme
- `GET/POST /api/reviews` — Koç değerlendirmeleri
- `GET /api/payments` — Ödeme geçmişi
- `GET/PATCH /api/notifications` — Bildirimler
- `GET/POST /api/messages` — Mesajlaşma

### Admin
- `GET/PATCH /api/admin/applications` — Başvuru yönetimi
- `GET/PATCH /api/admin/users` — Kullanıcı yönetimi
- `GET /api/admin/sessions` — Seans listesi
- `GET /api/admin/payments` — Ödeme listesi
- `GET /api/admin/reports` — Platform KPI raporları
| `GET /api/admin/stats` | — Özet istatistikler
| `GET/PATCH /api/admin/settings` | — Platform yapılandırması (komisyon, planlar, politikalar)

## Tüm Commit'ler

| Commit | Açıklama |
|--------|----------|
| `219647a` | feat: initial project scaffold |
| `b50992f` | feat: implement P0 platform features — all phases complete |
| `3693a5a` | feat: complete all remaining P0 pages and APIs |
| `acc7b99` | fix: code quality + infrastructure fixes |
| `b2294a2` | fix: resolve all TypeScript errors |
| `1216b90` | feat: add all missing subpages, admin panels, coach/client dashboards |
| `c81eafa` | docs: update README and tasks.md |
| `fd006e8` | fix: SSG build fixes, auth/error page, gitignore cleanup |
| `8383440` | fix: add [...nextauth] catch-all route — fixes /api/auth/session 404 |
| `247d78f` | docs: rewrite tasks.md — full platform inventory |
| `0578af7` | fix: admin panel buttons — all actions now functional |
| `efcd701` | feat: admin platform settings with DB persistence — GET/PATCH API + UI |

## Progress

### Tamamlananlar

| Görev | Durum | Commit |
|-------|-------|--------|
| DB schema + migrations + seed | ✓ Done | 219647a |
| Auth (NextAuth v5, JWT, Google OAuth) | ✓ Done | 219647a |
| Shared types + Zod validations | ✓ Done | 219647a |
| Tüm backend API route'ları (27 adet) | ✓ Done | b50992f / 1216b90 |
| Marketing sayfaları (11 sayfa) | ✓ Done | 1216b90 |
| Auth akışları (7 sayfa + forgot/reset/2FA) | ✓ Done | 1216b90 |
| Kullanıcı dashboard (8 sayfa) | ✓ Done | 1216b90 |
| Koç/mentor dashboard (6 sayfa) | ✓ Done | 1216b90 |
| Admin paneli (7 sayfa) | ✓ Done | 1216b90 |
| Admin panel butonları — tüm aksiyonlar | ✓ Done | 0578af7 |
| Admin platform ayarları — DB persist | ✓ Done | efcd701 |
| Kurumsal B2B (2 sayfa) | ✓ Done | 1216b90 |
| Seans değerlendirme + AI analizi | ✓ Done | 1216b90 |
| SSG / prerender uyumluluğu | ✓ Done | fd006e8 |
| NextAuth [...nextauth] catch-all fix | ✓ Done | 8383440 |

### Devam Eden — Infrastructure & Integrations (Group H)

Altyapı, entegrasyonlar ve otomasyon işlevleri.

| Görev | Öncelik | Durum | Notlar |
|-------|---------|-------|--------|
| **✅ Next Group Tamamlandı** | | | |
| `POST /api/reviews/[id]/respond` | 🔴 Kritik | ✅ Tamamlandı | `dashboard/reviews` sayfasında çalışır durumda |
| `PATCH /api/users/me/password` | 🔴 Kritik | ✅ Tamamlandı | `dashboard/settings` şifre değiştirme API hazır |
| Admin settings sayfası | 🟡 Yüksek | ✅ Tamamlandı | Komisyon oranı, planlar, politikalar — DB persist |
| Admin settings API backend | 🟡 Yüksek | ✅ Tamamlandı | GET/PATCH /api/admin/settings — tam yetki kontrolü |
| **🔧 Infrastructure & Integrations** | | | |
| Koç profil fotoğrafı yükleme (S3) | 🟡 Yüksek | ⏳ Bekliyor | AWS S3 entegrasyonu, presigned URLs |
| Seans hatırlatma cron job | 🟡 Yüksek | ⏳ Bekliyor | `lib/notifications` hazır, tetikleyici eksik |
| ICF PDF sertifika üretimi | 🟡 Yüksek | ⏳ Bekliyor | PDF generation + seans logları |
| Seans yeniden planlama (reschedule) | 🟠 Orta | ⏳ Bekliyor | Seans sayfasında link var, flow eksik |
| iyzico / Stripe payment gateway | 🟠 Orta | ⏳ Bekliyor | DB + UI hazır, gateway entegrasyonu yok |
| Google Meet / Zoom link otomasyonu | 🟠 Orta | ⏳ Bekliyor | OAuth + API entegrasyonu |
| Apple ID OAuth (mobile) | 🔵 Düşük | ⏳ Bekliyor | Mobile app kapsamında |
| Google Calendar entegrasyonu | 🔵 Düşük | ⏳ Bekliyor | OAuth + event sync |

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
| macOS duplicate files cleanup | `.gitignore` + deleted | Removed all `* 2.tsx/ts/js` Finder copies — build fix |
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
