<instructions>
This file will be automatically added to your context. 
It serves multiple purposes:
  1. Storing frequently used tools so you can use them without searching each time
  2. Recording the user's code style preferences (naming conventions, preferred libraries, etc.)
  3. Maintaining useful information about the codebase structure and organization
  4. Remembering tricky quirks from this codebase

When you spend time searching for certain configuration files, tricky code coupled dependencies, or other codebase information, add that to this CODER.md file so you can remember it for next time.
Keep entries sorted in DESC order (newest first) so recent knowledge stays in prompt context if the file is truncated.
</instructions>

<coder>
## 2026-12-17
- Hosted and wired official Faizan Services logo URL into header/admin/auth surfaces (`src/sections/Navbar.tsx`, `src/components/admin/SuperAdminPanel.tsx`, `src/config/integrations.ts`).
- Repointed favicon links to the uploaded square logo and fixed stale Twitter description branding (`index.html`).
- Applied theme normalization by overriding old dark/cyan utility classes with green/white brand palette in shared stylesheet (`src/style.css`).
- Kept existing structure/features intact while swapping hardcoded legacy palette behavior through central style overrides.
## 2026-12-17
- Integrated Anima Playground React SDK provider in `src/main.tsx` and data/auth hooks in `src/components/admin/SuperAdminPanel.tsx`.
- Replaced localStorage-based admin config with SDK entities: `SystemSettings`, `SystemConnection`, `PaymentSubmission`, and `AuditLog`.
- Added secure first-time owner setup flow gated by `useAuth({ requireAuth: true })` and owner-bound write controls.
- Implemented Admin > System Connections (Supabase/Firebase) with save/test/status and real fetch-based error handling.
- Rebranded user-facing copy/metadata to Zavi AI + Faizan Services across `index.html` and key sections.
## 2026-12-17
- Added backend-independent owner control center at hash route `#super-admin` via `src/components/admin/SuperAdminPanel.tsx` and conditional rendering in `src/App.tsx`.
- Added modular integration contracts and defaults in `src/types/superAdmin.ts` and `src/config/integrations.ts`.
- Added disconnected-by-default service adapters for database/auth/api/storage/user management in `src/services/*Service.ts`.
- Pricing is centralized in `src/config/pricing.ts` and consumed by `src/sections/LifetimePlan.tsx` and `src/sections/Faq.tsx`.
- UI remains a single-page React app (`src/App.tsx`) with section-based anchors (`#home`, `#pricing`, `#about`, `#contact`) and now includes an owner-only admin hash view.
</coder>
