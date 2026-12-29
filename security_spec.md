# Security Specification — Teslim Cosanostra Consult

## 1. Core Data Invariants
1. User profile PII (`email`, `phone`, `address`, `company`) resides exclusively in `/users/{userId}/private/{docId}` and is readable only by its owner or a verified admin.
2. Customers cannot self-assign `role: "admin"`, self-approve BNPL financing (`status: "approved"`), or self-verify Paystack/Flutterwave payments (`status: "verified"`).
3. Investment applications require explicit `riskDisclosureAccepted: true` before creation.
4. Installment ledger entries (`/installmentPlans/{planId}/ledger/{entryId}`) must match an existing parent plan owned by the caller via Master Gate `get()`.
5. All guest and customer enquiries forbid public `get`/`list` queries; only the owner or admin can read them.
6. Every document ID validated on single-document operations matches `^[a-zA-Z0-9_\-]+$` (length 1–128).
7. Every string field carries explicit length bounds and every timestamp enforces `request.time` on creation/update.

## 2. Adversarial Scenarios Covered ("Dirty Dozen")
1. Self-escalation: Customer writes `role: "admin"` on `/users/{uid}` -> DENIED.
2. Cross-tenant PII read: User A reads `/users/{userB}/private/info` -> DENIED.
3. Shadow field injection: Write injects unexpected key `isVerified: true` on `/payments/{id}` -> DENIED via `hasOnly`.
4. Payment forgery: Customer creates payment record with `status: "verified"` -> DENIED.
5. BNPL self-approval: Customer creates or updates BNPL app to `status: "approved"` -> DENIED.
6. Missing risk disclosure: Investment app submitted with `riskDisclosureAccepted: false` -> DENIED.
7. Orphaned ledger write: Ledger entry written under another user's `planId` -> DENIED via parent `get()`.
8. Blanket enquiry scraping: Unauthenticated or peer user lists `/enquiries` -> DENIED.
9. Spoofed admin email: Token has admin email string with `email_verified: false` -> DENIED.
10. ID poisoning: Document ID exceeds 128 chars or contains disallowed characters -> DENIED.
11. Backdated timestamp: Create supplies client timestamp instead of `serverTimestamp()` -> DENIED.
12. Terminal state tampering: Customer re-opens a `cancelled` or `completed` reservation -> DENIED.
