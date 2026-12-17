# LABEXAM PRO — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner-Isolated Private Data**: `/users/{userId}`, `/users/{userId}/attempts/{attemptId}`, `/users/{userId}/bookmarks/{questionId}`, and `/users/{userId}/mistakes/{questionId}` can only be read, created, updated, or deleted by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`), or an authenticated Admin.
2. **PII Isolation**: User profiles store `email` and `displayName` inside `/users/{userId}`, which strictly forbids blanket signed-in reads (`allow get, list: if isOwner(userId) || isAdmin()`).
3. **Immutable Attempts**: Once a `TestAttempt` is created under `/users/{userId}/attempts/{attemptId}`, students cannot alter their score, correctCount, or answers after submission (`allow update: if isAdmin()`).
4. **Admin-Only Question Publishing**: Only verified admins (`pitendrakumarsahoo52@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, approve, or delete documents in `/questions/{questionId}`. Public/student reads are strictly scoped to `resource.data.approvalState == 'approved'`.
5. **No Self-Assigned Roles**: Users cannot create or modify `/admins/{adminId}` or inject `role`/`isAdmin` shadow keys into `/users/{userId}`.
6. **Temporal & Structural Integrity**: All `createdAt`/`updatedAt` timestamps on write must equal `request.time`, all string fields enforce explicit `.size()` ceilings matching `firebase-blueprint.json`, and all single-doc IDs enforce `isValidId()`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Role Escalation on User Profile**: `PUT /users/u1` with `{ uid: "u1", displayName: "A", email: "a@b.com", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` -> Blocked by `keys().hasOnly(...)`.
2. **Cross-User PII Read**: `GET /users/u2` authenticated as `u1` -> Blocked by `isOwner(userId) || isAdmin()`.
3. **Spoofed Admin Email (Unverified)**: `POST /questions/q1` with `email == "pitendrakumarsahoo52@gmail.com"` and `email_verified == false` -> Blocked by `request.auth.token.email_verified == true`.
4. **Student Score Tampering**: `PATCH /users/u1/attempts/att1` with `{ score: 100 }` as `u1` -> Blocked (`allow update: if isAdmin()`).
5. **Forged Owner UID on Attempt**: `POST /users/u1/attempts/att1` with `{ userId: "u2", ... }` -> Blocked by `incoming().userId == userId`.
6. **Unapproved Question Leak**: `LIST /questions` without `where('approvalState', '==', 'approved')` as student -> Blocked by `resource.data.approvalState == 'approved' || isAdmin()`.
7. **Student Publishing Question**: `POST /questions/q99` as non-admin verified student -> Blocked by `isAdmin()`.
8. **ID Poisoning**: `PUT /users/u1/bookmarks/../../../../etc/passwd` -> Blocked by `isValidId(questionId)`.
9. **Denial-of-Wallet Oversized String**: `PUT /users/u1/bookmarks/hem_001` with 50KB `note` -> Blocked by `data.note.size() <= 1000`.
10. **Forged Timestamp**: `POST /questionFlags/f1` with client-supplied `createdAt: "2020-01-01"` instead of `request.time` -> Blocked by `data.createdAt == request.time`.
11. **Admin Registry Self-Grant**: `PUT /admins/u1` as non-admin student -> Blocked (`allow write: if false`).
12. **Blanket Flag Scraping**: `LIST /questionFlags` as regular student -> Blocked (`allow list: if isAdmin() || resource.data.userId == request.auth.uid`).
