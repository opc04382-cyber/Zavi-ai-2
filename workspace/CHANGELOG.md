<instructions>
## 🚨 MANDATORY: CHANGELOG TRACKING 🚨

You MUST maintain this file to track your work across messages. This is NON-NEGOTIABLE.

---

## INSTRUCTIONS

- **MAX 5 lines** per entry - be concise but informative
- **Include file paths** of key files modified or discovered
- **Note patterns/conventions** found in the codebase
- **Sort entries by date** in DESCENDING order (most recent first)
- If this file gets corrupted, messy, or unsorted -> re-create it. 
- CRITICAL: Updating this file at the END of EVERY response is MANDATORY.
- CRITICAL: Keep this file under 300 lines. You are allowed to summarize, change the format, delete entries, etc., in order to keep it under the limit.

</instructions>

<changelog>
- 2026-12-17: Applied uploaded Faizan logo to navbar, admin login/header, defaults, and favicon links; updated stale branded meta copy (`src/sections/Navbar.tsx`, `src/components/admin/SuperAdminPanel.tsx`, `src/config/integrations.ts`, `index.html`).
- 2026-12-17: Replaced legacy dark/cyan-heavy visual tokens with green/white brand overrides and improved focus/selection contrast (`src/style.css`, `src/App.tsx`).
- 2026-12-17: Integrated `@animaapp/playground-react-sdk` and wrapped app with `AnimaProvider` (`package.json`, `src/main.tsx`).
- 2026-12-17: Rebuilt Super Admin with SDK-backed auth/data persistence, owner setup gate, system connections, payments, users, and audit log (`src/components/admin/SuperAdminPanel.tsx`).
- 2026-12-17: Updated admin/domain config defaults and super admin typing for branding/payment/provider/auth controls (`src/config/integrations.ts`, `src/types/superAdmin.ts`).
</changelog>
