# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Supervisor Exclusivity**: Only an authenticated user with `email_verified == true` and `email == 'learnwithbrotes@gmail.com'` is the supervisor (`isAdmin()`).
2. **PII Isolation**: Applicants' emails and registration statuses under `/registration_requests/{userId}` can ONLY be read (`get`/`list`) by the owner (`request.auth.uid == userId`) or the supervisor.
3. **Zero Privilege Escalation**: Applicants cannot create or update their own `/registration_requests/{userId}` with `status: 'approved'` unless atomically redeeming an unused valid `/secret_codes/{codeId}` verified via `getAfter(...)`.
4. **Secret Code Confidentiality**: Non-admin users can never read or list `/secret_codes/{codeId}` documents, preventing scraping of unredeemed codes.
5. **Atomic Redemption & Target Binding**: Redeeming a secret code requires an atomic batch updating both `/secret_codes/{codeId}` (`used: false -> true`, `usedByUid == request.auth.uid`) and `/registration_requests/{userId}` (`status: 'approved'`, `codeRedeemed: true`), enforcing `targetUid`/`targetEmail` match if specified.
6. **Temporal & Structural Integrity**: Every document uses strict key allowlists (`hasAll`/`hasOnly`), `.size()` bounds on all strings, `isValidId` regex on path IDs, immutable `createdAt`/`uid`/`email`, and `request.time` server timestamps.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Approval on Create**: Non-admin creates `/registration_requests/{uid}` with `status: 'approved'` and no valid `getAfter` secret code redemption.
2. **Ghost Field Injection**: Non-admin creates `/registration_requests/{uid}` adding extra field `isAdmin: true`.
3. **Email Spoofing**: Unverified token (`email == 'learnwithbrotes@gmail.com'`, `email_verified: false`) attempts to list `/registration_requests` or create `/secret_codes`.
4. **UID Spoofing**: Authenticated user A creates `/registration_requests/userB` or sets `uid: 'userB'`.
5. **Other User PII Read**: Authenticated user A attempts `get` on `/registration_requests/userB`.
6. **Unauthorized List Scraping**: Non-admin runs `list` on `/registration_requests` without `uid == request.auth.uid` constraint, or attempts `list` on `/secret_codes`.
7. **Status Shortcutting on Update**: Rejected user attempts to change `status: 'rejected'` back to `'pending'` or `'approved'` without admin or secret code.
8. **Code Reuse Attack**: User attempts to redeem a `/secret_codes/{codeId}` that already has `used == true`.
9. **Wrong Target Code Hijack**: User B attempts to redeem a `/secret_codes/{codeId}` bound to `targetEmail: 'userA@example.com'`.
10. **Non-Atomic Orphaned Approval**: User updates `/registration_requests/{uid}` to `status: 'approved', codeRedeemed: true` without updating `/secret_codes/{codeId}` in the same batch.
11. **Denial of Wallet / ID Poisoning**: User attempts write with a 2KB string in `learnerNote` or invalid characters in document ID.
12. **Client Timestamp Forgery**: User submits `createdAt` or `updatedAt` different from `request.time`.
