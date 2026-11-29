# SIFL Platform Security Rules Specification

## Data Invariants
1. **Primary Admin Sovereignty**: Only `kingsleydeesilver@gmail.com` (`email_verified == true`) can create Partner Admins, toggle `config/global.isMockEnabled`, and modify `config/cms` or `sifl_services`.
2. **No Self-Privilege Escalation**: Users creating their own `/users/{userId}` document must have `role == 'student'` and `userId == request.auth.uid`. Updates to `role` are forbidden except by Primary Admin.
3. **PII Isolation**: `/users`, `/accessCodes`, `/notifications`, `/mockAttempts`, and `/supportTickets` forbid blanket `list` queries by unauthenticated or non-owner users.
4. **Parent Check Isolation**: `/parentReports/{reportKey}` allows single-document `get` only by exact hashed/composite `phone_code` key (`allow list: if false;`), never exposing emails or phone numbers.
5. **Project Approval Gate**: Public reads of `/sifl_projects` are restricted to `resource.data.status == 'approved'`. Students can submit projects with `status == 'pending'`.
6. **Path & Type Integrity**: Every single-document operation enforces `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars), strict `keys().hasAll(...)` + `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, and `request.time` timestamp enforcement.

## Red Team Adversarial Payloads
1. Self-assigning `role: "primary_admin"` during signup on `/users/{uid}` -> DENIED.
2. Updating own `/users/{uid}` to add `role: "partner_admin"` -> DENIED.
3. Unverified email matching `kingsleydeesilver@gmail.com` with `email_verified: false` -> DENIED.
4. Blanket `list` on `/users` by a student -> DENIED.
5. Blanket `list` on `/parentReports` -> DENIED.
6. Creating `/config/global` or toggling `isMockEnabled: true` as a student or tutor -> DENIED.
7. Submitting `/sifl_projects` directly with `status: "approved"` as a student -> DENIED.
8. Injecting a ghost field `isVerified: true` into `/mockAttempts` -> DENIED.
9. Injecting a 2KB document ID string into `/questions/{id}` -> DENIED.
10. Creating `/accessCodes` as a student -> DENIED.
11. Spoofing `userId` in `/mockAttempts` to another student's UID -> DENIED.
12. Deleting `/certificates/{id}` as a student -> DENIED.
