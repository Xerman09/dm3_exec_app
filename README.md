# DM3 Exec App

React Native (Expo + TypeScript) executive mobile application for **DM3 Durable Medical Equipment (DME)** business owners and clinic administrators.

- **Multi-Tenant Security:** Strictly scoped to the authenticated user's clinic (`acc_no`) derived from the verified JWT.
- **HIPAA Compliance:** TOTP MFA, encrypted token storage, biometric lock, idle timeout, privacy shield, and immutable backend audit logging.
- **Roadmap:** See [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) for the full 10-phase development plan.

## Getting Started

```bash
cp .env.example .env
npm install
npm start
```

## Scripts

- `npm start` — Start Expo dev server
- `npm run android` — Launch on Android emulator/device
- `npm run ios` — Launch on iOS simulator/device
- `npm run typecheck` — Run TypeScript strict type-checking
- `npm run lint` — Run ESLint
- `npm run format` — Format source files with Prettier

## Project Structure

```text
dm3_exec_app/
├── app/                # Expo Router screens
├── src/
│   ├── api/            # Axios client & API modules
│   ├── components/     # Shared UI components
│   ├── config/         # Validated runtime environment config
│   ├── features/       # Domain modules (dashboard, billing, operations, reports, admin)
│   ├── hooks/          # Custom React hooks
│   ├── store/          # Zustand client stores
│   ├── theme/          # Design tokens
│   ├── types/          # API contract & domain types
│   └── utils/          # Formatters & HIPAA-safe masking helpers
├── assets/             # App icons & splash assets
└── DEVELOPMENT_PLAN.md # Phased development roadmap
```
