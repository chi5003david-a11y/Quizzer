# Security Specification — EXAMORA AI Firestore Rules

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. Nobody can `list` `/users` or read another user's email, phone number, or institution.
3. A `UsernameReservation` at `/usernames/{usernameLower}` contains zero PII (only `uid` and `createdAt`), cannot be listed, and can only be claimed atomically alongside a valid `/users/{uid}` document.
4. `createdAt` and `uid` are strictly immutable after creation; `updatedAt` must always equal `request.time`.
5. `StudyMaterialRecord`, `ExamRecord`, and `ExamAttemptRecord` live under `/users/{userId}/...`, enforce `userId == request.auth.uid` and `email_verified == true` on writes, and reject oversized or shadow fields.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated profile read**: `GET /users/user_1` with `auth: null` -> `PERMISSION_DENIED`.
2. **Cross-user PII read**: `GET /users/user_2` signed in as `user_1` -> `PERMISSION_DENIED`.
3. **Unverified email write**: `CREATE /users/user_1` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow field injection**: `CREATE /users/user_1` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Identity spoofing**: `CREATE /users/user_1` with `uid: "user_2"` -> `PERMISSION_DENIED`.
6. **Client-forged timestamp**: `CREATE /users/user_1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Immutable field mutation**: `UPDATE /users/user_1` modifying `createdAt` or `uid` -> `PERMISSION_DENIED`.
8. **XSS URL injection**: `UPDATE /users/user_1` with `profileImageUrl: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
9. **Invalid learner category**: `CREATE /users/user_1` with `learnerCategory: "admin"` -> `PERMISSION_DENIED`.
10. **Oversized ID poisoning**: `GET /users/${"a".repeat(200)}` -> `PERMISSION_DENIED`.
11. **Username hijacking**: `DELETE /usernames/alice` signed in as `bob` -> `PERMISSION_DENIED`.
12. **Blanket collection listing**: `LIST /users` or `LIST /usernames` -> `PERMISSION_DENIED`.
