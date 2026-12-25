# DM3 Exec App — Detailed Phased Development Plan

- **Repository:** [https://github.com/Xerman09/dm3_exec_app](https://github.com/Xerman09/dm3_exec_app)
- **Framework:** React Native (Expo + TypeScript)
- **Target Users:** Business Admins & Business Owners (Multi-Tenant — Strict Single-Business Data Isolation)
- **Backend System:** DM3 Durable Medical Equipment (DME) System (`dm3/` — PHP 8+, MySQLi, HIPAA-Compliant)

---

## 1. Executive Summary & Core Goals

The **DM3 Exec App** is a dedicated mobile companion application for **business owners and clinic administrators** operating on the multi-tenant DM3 Durable Medical Equipment (DME) platform. It delivers real-time operational KPIs, billing/financial insights, SWO (Standard Written Order) and delivery oversight, business reports, complaint monitoring, and team administration from iOS and Android devices.

### Non-Negotiable Architectural Rules

1. **Strict Multi-Tenant Isolation (Anti-IDOR):**
   - Every tenant clinic is identified by `business_information.acc_no` (mapped to `users.account`).
   - All mobile API endpoints **must derive `acc_no` strictly from the verified JWT/Bearer token** on the server.
   - Any client-supplied `acc_no` or `account` parameter in query strings, headers, or request bodies **must be ignored or rejected**.
   - Business owners/admins can **only** access records belonging to their own `acc_no`. Cross-tenant access (even if someone tampers with IDs) must be blocked at the SQL query level (`WHERE acc_no = ?`) and logged as a security violation.
2. **Role-Based Access Gate:**
   - Only authenticated users with the **Business Admin / Owner** role (`admin` / `owner`) and `status = 'active'` may sign in to the DM3 Exec App.
   - Regular staff/operational accounts without executive privileges are denied access with a generic error and audit log entry.
3. **HIPAA Compliance (45 CFR § 164.312):**
   - **Access Control & Authentication:** Strong password + TOTP MFA (`TotpManager`), brute-force lockout (5 failed attempts → 15-minute lock), short-lived JWT access tokens + rotating refresh tokens, biometric/PIN app lock, and automatic idle timeout.
   - **Audit Controls:** Every login, MFA challenge, failed access attempt, report view, export, and admin action is recorded in DM3's immutable audit log (`Logger::logAudit`).
   - **Transmission & Storage Security:** HTTPS/TLS 1.2+ only; tokens stored exclusively in hardware-backed encrypted storage (`expo-secure-store` / Keychain / Keystore); **never** persist PHI in AsyncStorage, logs, or unencrypted caches.
   - **Privacy Shielding:** App-switcher blur screen, screenshot restriction on sensitive screens, and **zero PHI** in push notifications.
4. **Android APK Compression & Size Budget (≤ 20 MB):**
   - Always compress and optimize every generated Android `.apk` file so the final distributable stays **at or under 20 MB** (never ship an uncompressed 100 MB universal fat APK).
   - Every release APK build must enable:
     - Single 64-bit mobile ABI (`reactNativeArchitectures=arm64-v8a`) instead of bundling `x86`, `x86_64`, and `armeabi-v7a`
     - R8/ProGuard code minification (`android.enableMinifyInReleaseBuilds=true`)
     - Unused resource shrinking (`android.enableShrinkResourcesInReleaseBuilds=true`) & PNG crunching (`android.enablePngCrunchInReleaseBuilds=true`)
     - Native library DEFLATE compression (`packagingOptions { jniLibs { useLegacyPackaging = true } }`)

---

## 2. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Mobile["DM3 Exec App (React Native / Expo)"]
        UI["Screens & Charts"]
        Auth["Auth + Biometric Lock + SecureStore"]
        Query["TanStack Query + API Client"]
        Push["Expo Notifications (Zero-PHI)"]
    end

    subgraph API["DM3 Executive REST API (dm3/api/exec/v1/)"]
        MW["JWT Auth + Role Guard + Tenant Scope (acc_no)"]
        Controllers["Exec Controllers (Dashboard, Billing, Ops, Reports, Admin)"]
        Classes["Existing DM3 Classes (AuthManager, TotpManager, Logger, BusinessManager, UserManager)"]
    end

    subgraph DB["DM3 MySQL Database"]
        Tables["users, business_information, patient_information, doctors, swo, delivery, billing, complaints, audit_logs, mobile_refresh_tokens, mobile_device_tokens"]
    end

    UI --> Query
    Auth --> Query
    Query -->|"HTTPS + Bearer JWT"| MW
    MW --> Controllers
    Controllers --> Classes
    Classes --> Tables
    Controllers -->|"Zero-PHI Alerts"| Push
```

---

## 3. Recommended Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Mobile Framework** | React Native (Expo SDK, TypeScript) | Cross-platform iOS & Android with EAS Build |
| **Navigation** | Expo Router (File-based) | Typed bottom tabs, stacks, and auth route guards |
| **Server State & Caching** | TanStack Query (React Query) | Data fetching, pull-to-refresh, pagination, cache invalidation |
| **Client State** | Zustand | Lightweight auth/session state, active filters, UI preferences |
| **HTTP Client** | Axios | Interceptors for Bearer JWT injection & automatic token refresh |
| **Secure Storage** | `expo-secure-store` | Hardware-encrypted Keychain (iOS) & Keystore (Android) |
| **Biometrics & Privacy** | `expo-local-authentication`, `expo-screen-capture` | FaceID/TouchID/PIN lock & screenshot/app-switcher protection |
| **UI & Charts** | NativeWind (Tailwind RN) + `react-native-gifted-charts` / Victory Native | Clean executive dashboard cards, KPIs, bar/line/pie charts |
| **Forms & Validation** | React Hook Form + Zod | Type-safe login, MFA, profile, and filter forms |
| **Push Notifications** | `expo-notifications` (FCM + APNs) | Zero-PHI operational alerts |
| **Backend API** | PHP 8+ (`dm3/api/exec/v1/`) + `firebase/php-jwt` | Stateless JSON API reusing DM3 MySQLi & core classes |
| **Testing & CI/CD** | Jest, React Native Testing Library, Maestro (E2E), GitHub Actions, EAS | Automated quality gates & store builds |

---

## 4. Phased Development Plan

---

### Phase 0: Project Setup, Architecture & Repo Foundation
**Goal:** Establish a clean, scalable React Native TypeScript codebase in `dm3_exec_app` and finalize the API contract with the DM3 backend.

#### Steps
1. **Initialize Expo + TypeScript Project**
   - Scaffold the Expo project inside `dm3_exec_app` using the TypeScript template.
   - Configure `app.json` / `app.config.ts` with app name (`DM3 Exec`), bundle identifiers (`com.dm3.exec`), versioning, and environment switching (`development`, `staging`, `production`).
2. **Establish Folder Structure**
   ```text
   dm3_exec_app/
   ├── app/                    # Expo Router screens ((auth), (tabs), modals)
   ├── src/
   │   ├── api/                # Axios client, interceptors, endpoint modules
   │   ├── components/         # Reusable UI (KPI cards, charts, badges, empty states)
   │   ├── features/           # Domain modules (dashboard, billing, operations, reports, admin)
   │   ├── hooks/              # Custom hooks (useIdleTimeout, useBiometrics, useTenant)
   │   ├── store/              # Zustand stores (authStore, filterStore, uiStore)
   │   ├── theme/              # Design tokens, colors, typography, dark/light mode
   │   ├── types/              # TypeScript interfaces mirroring DM3 API contracts
   │   └── utils/              # Formatters (currency, dates, HIPAA-safe masking)
   ├── assets/                 # App icons, splash screen, branding
   └── DEVELOPMENT_PLAN.md
   ```
3. **Developer Tooling & Code Quality**
   - Configure ESLint, Prettier, TypeScript `strict: true`, and path aliases (`@/*`).
   - Add `.env.example` (never commit secrets) and `.gitignore`.
   - Set up Git branching strategy (`main`, `develop`, `feature/*`) and PR checklist.
4. **Define API Contract & Design System**
   - Document standardized JSON response envelope (`{ success, data, meta, error }`) and HTTP status codes (`200`, `201`, `400`, `401`, `403`, `422`, `429`, `500`).
   - Define mobile UI design tokens (executive color palette, KPI card layouts, chart styles, typography, skeleton loaders).

#### Exit Criteria
- App builds and launches cleanly on iOS Simulator / Android Emulator (or Expo Go / Dev Client).
- Linting, type-checking, and environment config switching pass with zero errors.

---

### Phase 1: Backend Executive REST API Foundation (`dm3/api/exec/v1/`)
**Goal:** Build a stateless, HIPAA-compliant, tenant-isolated REST API layer on top of the existing DM3 PHP backend without disrupting the web application.

#### Steps
1. **Install JWT Library & Database Migrations**
   - Add `firebase/php-jwt` via Composer in `dm3/composer.json`.
   - Create database migration script in `dm3/database/` for:
     - `mobile_refresh_tokens` (`id`, `user_id`, `acc_no`, `token_hash`, `device_id`, `device_name`, `expires_at`, `revoked_at`, `created_at`).
     - `mobile_device_tokens` (`id`, `user_id`, `acc_no`, `expo_push_token`, `platform`, `updated_at`) for Phase 8 push alerts.
2. **Core API Bootstrap & Security Middleware (`dm3/api/exec/v1/core/`)**
   - `bootstrap.php`: Strict JSON headers, `display_errors = 0`, CORS configuration, security headers (`X-Content-Type-Options: nosniff`, `Cache-Control: no-store`), standardized error handler (no stack traces leaked).
   - `jwt_helper.php`: Issue short-lived Access Tokens (15 minutes) containing `{ sub: user_id, acc_no, role, username, mfa_verified: true }` and opaque Refresh Tokens (14–30 days, hashed in DB with rotation on use).
   - `auth_middleware.php`:
     - Validate `Authorization: Bearer <token>`.
     - Verify user is still `active` in `users` and business is `active` in `business_information`.
     - **Enforce Executive Role Guard:** Allow only business `admin` / `owner` roles.
     - **Enforce Strict Tenant Context:** Inject `$authContext = ['user_id', 'acc_no', 'username', 'role']` from the verified token; reject/ignore any client-supplied `acc_no`.
   - `rate_limiter.php`: Throttle login and MFA endpoints per IP and account.
3. **Authentication & MFA Endpoints (`dm3/api/exec/v1/auth/`)**
   - `POST /auth/login`: Accepts `{ account, username, password, device_id, device_name }`. Reuses DM3's `password_verify`, 5-attempt / 15-minute lockout logic, anti-enumeration messages, and `Logger::logAudit('LOGIN_SUCCESS' / 'LOGIN_FAILURE')`.
     - If `totp_enabled = 1`, returns `{ mfa_required: true, mfa_challenge_token }` (short-lived 5-minute pre-auth token, **not** a full access token).
     - Otherwise returns `{ access_token, refresh_token, user, business }`.
   - `POST /auth/mfa/verify`: Verifies 6-digit TOTP code via `TotpManager`, issues full `{ access_token, refresh_token, user, business }`, and logs audit event.
   - `POST /auth/refresh`: Rotates refresh token (revokes old token, detects replay attacks and revokes token family if reused) and returns fresh token pair.
   - `POST /auth/logout`: Revokes current refresh token and logs `LOGOUT` audit event.
   - `GET /auth/me`: Returns authenticated user profile and scoped `business_information` (logo, clinic name, `acc_no`, status).

#### Exit Criteria
- All auth endpoints tested with Postman/automated PHP tests.
- Confirmed: non-admin/owner users cannot log in; tampered `acc_no` cannot access another business; MFA challenge is enforced when enabled; all events write to DM3's audit log.

---

### Phase 2: Mobile App Core Shell, Authentication & HIPAA Device Security
**Goal:** Implement secure sign-in, MFA verification, token lifecycle management, biometric lock, and navigation shell in React Native.

#### Steps
1. **API Client & Token Management (`src/api/`)**
   - Build Axios instance with base URL from environment config.
   - Request interceptor: Attach `Authorization: Bearer <access_token>` from `expo-secure-store`.
   - Response interceptor: Handle `401 Unauthorized` with a single-flight token refresh queue (preventing concurrent refresh storms); force logout and clear secure storage if refresh fails.
2. **Authentication Flow Screens (`app/(auth)/`)**
   - **Sign-In Screen:** Account Number (`acc_no`), Username, Password (with show/hide toggle), validation via Zod, lockout/generic error banners.
   - **TOTP MFA Verification Screen:** 6-digit OTP input with countdown/error handling.
   - **Session Expired / Locked Screen:** Clean re-authentication prompt.
3. **Device-Level HIPAA Security (`src/hooks/` & `src/components/`)**
   - **Biometric / PIN App Lock:** Prompt FaceID / TouchID / Fingerprint when returning from background (configurable in Settings).
   - **Idle Session Timeout:** Auto-lock or sign out after configurable inactivity window (default: 15 minutes).
   - **App-Switcher Privacy Shield:** Render a blurred/branded privacy overlay whenever `AppState` transitions to `inactive` or `background` so no business/patient figures appear in the OS task switcher.
   - **Screenshot Prevention:** Enable `expo-screen-capture` protection on sensitive screens.
4. **Main Navigation Shell (`app/(tabs)/`)**
   - Bottom tab navigator tailored for executives:
     1. **Dashboard** (KPIs & Alerts)
     2. **Billing** (Financial Analytics)
     3. **Operations** (Deliveries & SWOs)
     4. **Reports** (Business & Standard Reports)
     5. **More / Admin** (Team, Business Profile, Complaints, Audit Logs, Settings)
   - Persistent top business badge displaying the authenticated clinic's name and `acc_no` so the owner always knows their active tenant context.

#### Exit Criteria
- End-to-end login → MFA → authenticated tab navigation → token refresh → background lock → logout works seamlessly on both iOS and Android.

---

### Phase 3: Executive Dashboard & Real-Time KPIs
**Goal:** Give business owners an instant, high-level pulse of their clinic's daily performance the moment they open the app.

#### Backend Endpoints (`dm3/api/exec/v1/dashboard/`)
- `GET /dashboard/summary?start_date=&end_date=`: Port/reuse logic from `modules/dashboard/getSummaryData.php` strictly scoped to JWT `acc_no`:
  - Total active patients (`patient_information`)
  - Total doctors (`doctors`)
  - SWO breakdown (`signed`, `unsigned/pending`, `others`)
  - Delivery summary (`pending`, `completed`, `signature_pending`)
  - Billing snapshot (period totals & pending items)
- `GET /dashboard/announcements`: Active announcements relevant to the tenant.
- `GET /dashboard/action-items`: Counts of urgent items needing executive attention (overdue unsigned SWOs, pending deliveries, open complaints, unbilled items).

#### Mobile Features (`src/features/dashboard/`)
1. **Business Header & Date Filter Bar:** Quick presets (`Today`, `This Week`, `This Month`, `This Year`, `Custom Range`).
2. **KPI Summary Grid:** Interactive metric cards (Active Patients, Doctors, Signed vs. Unsigned SWOs, Pending Deliveries) with trend indicators and tap-to-drill-down navigation.
3. **Executive Charts:**
   - SWO Status Donut/Pie chart (`Signed` vs. `Unsigned` vs. `Others`).
   - 7-day / 30-day Operational Activity Sparkline or Bar chart.
4. **Action Required & Announcements Feed:** Priority cards that deep-link into Operations, Billing, or Complaints.
5. **UX Polish:** Pull-to-refresh, skeleton loading placeholders, graceful empty/error states.

#### Exit Criteria
- Dashboard numbers match the DM3 web dashboard (`dashboard.php`) 100% for the same `acc_no` and date range.

---

### Phase 4: Financial & Billing Analytics
**Goal:** Provide business owners with clear visibility into revenue, billing status, and period-over-period financial trends.

#### Backend Endpoints (`dm3/api/exec/v1/billing/`)
- `GET /billing/overview`: High-level KPIs (total billed, pending/unbilled count, period comparison) derived from `modules/dashboard/getBillingDashboard.php`.
- `GET /billing/reports?period=daily|monthly|yearly&year=&month=`: Aggregated financial data derived from `modules/reports/getBillingReport.php`, `getBillingReportMonthly.php`, and `getBillingReportYearly.php` — strictly filtered by `acc_no`.
- `GET /billing/list?page=&limit=&status=&search=`: Paginated billing summary records for executive drill-down.

#### Mobile Features (`src/features/billing/`)
1. **Billing Overview Cards:** Total Billed (MTD / YTD), Pending Billing, Collection/Completion Rate.
2. **Period Toggle & Interactive Charts:**
   - Switch between **Monthly** and **Yearly** revenue/billing charts.
   - Tap data points to view exact figures per month/period.
3. **Billing Breakdown List:** Filterable by status (`Billed`, `Pending`, `Hold`) with infinite scroll pagination and search.
4. **Minimum-Necessary Disclosure:** Display masked/minimal patient identifiers in list views; log HIPAA audit event if viewing full record details.

#### Exit Criteria
- Monthly and yearly totals match DM3's web billing reports for the authenticated `acc_no`.

---

### Phase 5: Operations Oversight (Deliveries, SWO & Barcode Status)
**Goal:** Enable owners and admins to monitor fulfillment bottlenecks, unsigned physician orders, and delivery completions in real time.

#### Backend Endpoints (`dm3/api/exec/v1/operations/`)
- `GET /operations/deliveries/summary` & `GET /operations/deliveries?status=&page=&limit=`: Scoped to `acc_no` (reusing `DeliveryManager` / `getDeliveryDashboard.php` / `getPendingDelivery.php`).
- `GET /operations/swo/summary` & `GET /operations/swo?status=&page=&limit=`: Signed vs. unsigned/pending SWOs (reusing `getPendingSwo.php` / `modules/swo/`).
- `GET /operations/barcode-notes?page=&limit=`: Recent barcode status & delivery notes (reusing `getBarcodeNoteDashboard.php`).

#### Mobile Features (`src/features/operations/`)
1. **Segmented Operations Hub:** Tabs for **Deliveries**, **SWO Orders**, and **Barcode Status**.
2. **Pending Deliveries View:** Filter by status (`Pending`, `In Transit`, `Delivered`, `Missing Signature`), showing route/date and signature completion badge.
3. **Unsigned SWO Tracker:** Highlight aging unsigned SWOs by doctor/clinic so owners can follow up on bottlenecks.
4. **Barcode & Delivery Notes Feed:** Quick inspection of flagged notes and status updates.
5. **Search & Pagination:** Server-side search and cursor/page pagination to keep payloads lightweight.

#### Exit Criteria
- All operational lists are strictly scoped to `acc_no`, paginate smoothly, and reflect live DM3 status changes.

---

### Phase 6: Business & Standard Reports + Export
**Goal:** Bring DM3's executive reporting suite to mobile with clean summaries and secure PDF/CSV sharing.

#### Backend Endpoints (`dm3/api/exec/v1/reports/`)
- `GET /reports/business?month=&year=`: Patient status distribution, referral source breakdown, and delivery distribution (reusing `modules/reports/getBusinessReport.php`).
- `GET /reports/standard?type=weekly|monthly|consolidated&start_date=&end_date=`: Standard operational reports (`getWeeklyStandardReport.php`, `getMonthlyStandardReport.php`, `getConsolidatedMonthlyStandardReport.php`).
- `GET /reports/specialized?type=incontinence|tcodes&month=&year=`: Specialized DME category reports.
- `POST /reports/export`: Generates a temporary, signed PDF/CSV summary (or streams directly over authenticated HTTPS) and writes a `REPORT_EXPORT` entry to the HIPAA audit log.

#### Mobile Features (`src/features/reports/`)
1. **Report Catalog Screen:** Categorized cards for Business Report, Weekly/Monthly/Consolidated Standard Reports, Billing Summary, Incontinence, and T-Codes Reports.
2. **Interactive Report Viewer:**
   - Month/Year/Date-range pickers.
   - Visual breakdown tables & horizontal bar charts (e.g., Top Referral Sources, Patient Status Distribution).
3. **Secure Export & Share:** Download PDF/CSV to temporary app cache via `expo-file-system`, open native share sheet (`expo-sharing`), and wipe temporary cached file after sharing/logout.

#### Exit Criteria
- Every report matches the corresponding DM3 web report for the same tenant and logs an audit entry upon view and export.

---

### Phase 7: Business Administration, Team Management & Complaints
**Goal:** Allow business owners and admins to manage their clinic profile, monitor staff accounts, review escalated complaints, and inspect audit logs.

#### Backend Endpoints (`dm3/api/exec/v1/admin/`)
- `GET /admin/business` & `PUT /admin/business`: Read/update own clinic's `business_information` (scoped strictly to JWT `acc_no`; root account `#1` protected).
- `GET /admin/users` & `PATCH /admin/users/{id}/status`: List staff belonging strictly to `acc_no` (reusing `UserManager`) and activate/deactivate staff accounts (preventing self-deactivation or cross-tenant ID manipulation).
- `GET /admin/complaints` & `GET /admin/complaints/{id}`: View clinic complaints and resolution statuses.
- `GET /admin/audit-logs?page=&limit=&action=`: Paginated HIPAA audit trail scoped strictly to the owner's `acc_no`.

#### Mobile Features (`src/features/admin/`)
1. **Business Profile Screen:** View clinic info, branding/logo, account number, and contact details; edit permitted business fields.
2. **Team / Staff Directory:** Search staff, view roles and last login times, and toggle account status (`Active` / `Inactive`) with confirmation modal.
3. **Complaints Oversight:** Track open, in-progress, and resolved patient/delivery complaints.
4. **Audit Trail Viewer:** Filterable security log showing logins, failed attempts, and report exports within the owner's business.
5. **App Security Settings:** Toggle Biometric Lock, adjust Idle Timeout (5 / 10 / 15 min), view MFA status, and Sign Out of All Devices.

#### Exit Criteria
- Admin actions update MySQL cleanly, enforce `WHERE id = ? AND account = ?` on every mutation, and generate immutable HIPAA audit logs.

---

### Phase 8: Zero-PHI Push Notifications & Offline Resilience
**Goal:** Proactively alert business owners to critical events without ever exposing protected health information.

#### Backend Implementation (`dm3/api/exec/v1/notifications/`)
- `POST /notifications/device-token` & `DELETE /notifications/device-token`: Register/unregister Expo Push Tokens tied to `(user_id, acc_no)`.
- `GET /notifications` & `PATCH /notifications/{id}/read`: In-app notification center feed.
- **Notification Dispatcher Service:** Sends **generic, zero-PHI** payloads via Expo Push API / FCM / APNs:
  - ✅ Good: `"DM3 Exec Alert: 4 SWOs have been pending signature for over 7 days."`
  - ✅ Good: `"DM3 Exec Alert: A new complaint has been escalated in your clinic."`
  - ❌ Never: Patient names, DOBs, diagnoses, MRNs, or addresses.

#### Mobile Features
1. Permission request flow & device token registration post-login (and automatic deregistration on logout).
2. Deep-linking from push notification tap → biometric/auth check → target screen.
3. In-app Notification Center with unread badge counter and notification category preferences.
4. Network status banner (`Offline — Showing last synced summary`) using NetInfo + TanStack Query (caching only non-PHI aggregate KPIs in memory; clearing all caches on logout).

#### Exit Criteria
- Push notifications deliver reliably on physical iOS and Android devices, contain zero PHI, and deep-link securely behind the auth/biometric gate.

---

### Phase 9: Security Hardening, QA Testing & Production Release
**Goal:** Validate multi-tenant isolation, HIPAA safeguards, app stability, and ship to the Apple App Store and Google Play Store.

#### Steps
1. **Multi-Tenant & Security Penetration Testing (Critical Gate)**
   - Create at least two test tenant businesses (e.g., `acc_no = 100` and `acc_no = 200`).
   - Attempt cross-tenant IDOR on every endpoint (passing Tenant B's `acc_no`, `user_id`, `patient_id`, `swo_id`, `delivery_id`, `complaint_id` while authenticated as Tenant A). Verify **100% rejection (`403`/`404`)** and zero data leakage.
   - Test role enforcement: verify non-admin/owner users are rejected on login and API calls.
   - Verify token expiration, refresh rotation, replay-attack revocation, 5-attempt lockout, and MFA enforcement.
   - Verify no tokens or PHI appear in device logs, network caches, screenshots, or crash reports.
2. **Automated Testing Suite**
   - **Backend:** PHPUnit tests for JWT auth, tenant isolation middleware, and report aggregation accuracy.
   - **Mobile Unit/Integration:** Jest + React Native Testing Library for auth store, interceptors, formatters, and core screens.
   - **E2E:** Maestro flows covering Sign-In → MFA → Dashboard → Billing → Operations → Reports → Logout.
3. **Performance & Polish**
   - Profile list rendering (`FlashList` / `FlatList` optimization), bundle size, startup time, and memory usage on low-end Android devices.
   - Verify accessibility (font scaling, contrast ratios, touch target sizes).
4. **CI/CD & Store Deployment**
   - Configure GitHub Actions for lint, typecheck, and unit tests on every PR.
   - Configure **EAS Build** profiles (`development`, `preview`, `production`) and **EAS Submit**.
   - Prepare App Store Connect & Google Play Console assets (privacy policy, HIPAA data safety declarations, screenshots with dummy data, test reviewer account).
   - Run internal beta via **TestFlight** (iOS) and **Google Play Internal Testing** (Android) with pilot business owners before public release.

#### Exit Criteria
- Zero high/critical security or tenant-isolation findings.
- Pilot business owners sign off on TestFlight / Play Internal builds.
- Production v1.0.0 live on App Store & Google Play.

---

## 5. Phase Summary & Recommended Execution Order

| Phase | Milestone | Primary Focus | Dependencies |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Foundation | Expo + TS repo setup, architecture, API contract | None |
| **Phase 1** | Backend Auth & Core API | `dm3/api/exec/v1/` JWT, MFA, Role & Tenant Middleware | Phase 0 |
| **Phase 2** | Mobile Auth & Security | Login, MFA, SecureStore, Biometrics, Idle Lock, Tabs | Phase 1 |
| **Phase 3** | Executive Dashboard | Real-time KPIs, SWO/Delivery/Patient counts, Announcements | Phase 2 |
| **Phase 4** | Financial & Billing | Monthly/Yearly billing charts, AR & billing list | Phase 2 |
| **Phase 5** | Operations Oversight | Deliveries, Pending SWOs, Barcode Status & Notes | Phase 2 |
| **Phase 6** | Reports & Export | Business/Standard/DME reports + HIPAA-audited PDF/CSV share | Phase 3–5 |
| **Phase 7** | Business Admin | Clinic Profile, Team Management, Complaints, Audit Logs | Phase 2 |
| **Phase 8** | Alerts & Resilience | Zero-PHI Push Notifications, Notification Center, Offline UX | Phase 3–7 |
| **Phase 9** | Hardening & Launch | IDOR/HIPAA Pen-Test, E2E QA, TestFlight/Play Beta, v1.0 Release | Phase 8 |

---

## 6. Immediate Next Steps

1. Confirm whether to use **Expo Managed Workflow (Recommended)** with EAS Build or Bare React Native CLI.
2. Confirm exact `users.role` values in DM3 that qualify as **Business Admin / Owner** (e.g., `admin`, `owner`).
3. Confirm hosting/domain setup for the DM3 API (`https://...`) so HTTPS/TLS and CORS can be configured for Phase 1.
4. Begin **Phase 0** by scaffolding the React Native project inside `dm3_exec_app`.
