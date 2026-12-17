<instructions>
This file powers chat suggestion chips. Keep it focused and actionable.

# Be proactive
- Suggest ideas and things the user might want to add *soon*. 
- Important things the user might be overlooking (SEO, more features, bug fixes). 
- Look specifically for bugs and edge cases the user might be missing (e.g., what if no user has logged in).

# Rules
- Each task must be wrapped in a "<todo id="todo-id">" and "</todo>" tag pair.
- Inside each <todo> block:
  - First line: title (required)
  - Second line: description (optional)
- The id must be a short stable identifier for the task and must not change when you rewrite the title or description.
- You should proactively review this file after each response, even if the user did not explicitly ask, maintain it if there were meaningful changes (new requirement, task completion, reprioritization, or stale task cleanup).
- Think BIG: suggest ambitious features, UX improvements, technical enhancements, and creative possibilities.
- Balance quick wins with transformative ideas — include both incremental improvements and bold new features.
- Aim for 3-5 high-impact tasks that would genuinely excite the user.
- Tasks should be specific enough to act on, but visionary enough to inspire.
- Remove or rewrite stale tasks when completed, obsolete, or clearly lower-priority than current work.
- Re-rank by impact and user value, not just urgency.
- Draw inspiration from the project's existing features — what would make them 10x better?
- Don't be afraid to suggest features the user hasn't explicitly mentioned.
</instructions>

<todo id="provider-rules-hardening">
Harden provider-side RLS / Firestore security rules
Apply strict admin-only write rules for settings, connections, payments, and audit logs in the selected provider console.
</todo>
<todo id="server-admin-bootstrap">
Add backend endpoint for first super admin bootstrap
Move first-owner assignment to a server-side verified endpoint with signed invite/token flow.
</todo>
<todo id="user-directory-integration">
Connect real user directory API for full admin listing
Replace activity-derived user list with provider-backed pagination including registration and last sign-in metadata.
</todo>
<todo id="payment-balance-sync">
Wire payment approvals to subscription/balance service
Trigger one-time backend entitlement update on approval with idempotency key and rollback-safe logs.
</todo>
<todo id="e2e-admin-security-tests">
Automate admin flows with integration tests
Test setup, auth-gated access, connection validation, payment approvals, and suspension controls end-to-end.
</todo>
