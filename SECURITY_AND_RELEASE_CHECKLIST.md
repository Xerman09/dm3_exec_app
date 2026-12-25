# DM3 Exec App — Security, HIPAA & Production Release Checklist

## 1. Multi-Tenant Isolation & Anti-IDOR Verification
- [x] Every `/api/exec/v1/*` endpoint derives `acc_no` strictly from the verified HS256 JWT (`exec_require_auth`).
- [x] Any cross-tenant `?acc_no=` or `?account=` query parameter is rejected with `403 TENANT_MISMATCH` and logged as a `SECURITY_VIOLATION` in `hipaa_audit_log`.
- [x] Root account `#1` and `superadmin`, `Manager`, `Rider`, and `User` roles are blocked from signing into the Exec App (Business `Admin` / `Owner` only).
- [x] Staff status mutations enforce `WHERE id = ? AND account = ?`, block self-deactivation, and revoke active mobile refresh tokens immediately.
- [x] Automated security verification script: `php dm3/scripts/test_exec_api_security.php`.

## 2. HIPAA Safeguards (45 CFR § 164.312)
- [x] **Authentication & MFA:** Password verification + 5-attempt / 15-minute lockout + TOTP MFA (`TotpManager::verifyCode`).
- [x] **Token Lifecycle:** 15-minute JWT access tokens + SHA-256 hashed rotating refresh tokens with replay-attack family revocation.
- [x] **Device Security:** Hardware-encrypted Keychain/Keystore (`expo-secure-store`), Face ID / Touch ID / PIN lock (`expo-local-authentication`), configurable idle auto-lock, app-switcher privacy shield, and screenshot prevention (`expo-screen-capture`).
- [x] **Minimum Necessary & Zero-PHI:** List views mask patient names to initials; CSV exports contain aggregate counts only and wipe temporary cache files immediately after sharing; push notifications enforce `exec_assert_zero_phi_text()`.
- [x] **Audit Controls:** Logins, MFA challenges, dashboard/report views, CSV exports, profile updates, and staff status changes are logged to `hipaa_audit_log`.

## 3. Pre-Release Deployment Steps
1. **Backend (`dm3`):**
   - Set a production 64+ char `EXEC_JWT_SECRET` and `EXEC_CORS_ORIGINS` in `.env` (HTTPS/TLS 1.2+ mandatory).
   - Run `php database/create_exec_mobile_tables.php` on production MySQL.
   - Run `php scripts/test_exec_api_security.php` on staging to verify all security gates pass.
2. **Mobile (`dm3_exec_app`):**
   - Set `EXPO_PUBLIC_API_BASE_URL=https://<your-dm3-domain>/api/exec/v1` in EAS environment secrets.
   - Build internal beta: `eas build --profile preview --platform all`.
   - Complete pilot testing with 2+ separate tenant clinic owners via TestFlight (iOS) and Google Play Internal Testing (Android).
   - Build & submit production v1.0.0: `eas build --profile production --platform all` followed by `eas submit --platform all`.
   - **APK Size Budget (≤ 20 MB):** Always compress release APKs (`arm64-v8a` only, R8 minification, resource shrinking, PNG crunching, and `jniLibs.useLegacyPackaging = true`) via `.github/workflows/build-android-apk.yml`.
