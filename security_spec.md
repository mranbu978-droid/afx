# StellarX Security Specification (Phase 0)

## 1. Data Invariants
1. **No Public Admin Escalation**: A student can never create `/admins/{uid}`, create `/mentors/{uid}`, or set `role: 'admin' | 'mentor'`, `status: 'suspended'`, or `assignedMentorId` on their own `/users/{uid}` document.
2. **Email Spoofing Guard**: Privileged email bootstrap (`aanbu1556@gmail.com`) strictly checks `request.auth.token.email_verified == true`.
3. **Strict PII Isolation**: `email` and `phone` live exclusively under `/users/{uid}/private/info` and are readable only by `isOwner(uid)` or `isAdmin()`.
4. **Mentor Scoping**: Mentors can only read progress, activity, submissions, and write notes for students whose `assignedMentorId == request.auth.uid`.
5. **Immutable Records**: `/auditLogs/{logId}` cannot be updated or deleted. Resolved support tickets lock non-admin updates.
6. **ID Poisoning & Payload Size Bounds**: Single-document IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`, every string has a `.size()` bound, and arrays (`tags`) are bounded to `<= 5`.
7. **Temporal Integrity**: `createdAt` and `updatedAt` use server timestamps (`request.time`).

## 2. The "Dirty Dozen" Attack Payloads
1. Student tries to create `/admins/{studentUid}` with `{ uid: studentUid, email: "aanbu1556@gmail.com" }` while `email_verified == false` -> **PERMISSION_DENIED**.
2. Student tries to update `/users/{studentUid}` with `{ role: "admin" }` -> **PERMISSION_DENIED**.
3. Student tries to update `/users/{studentUid}` with shadow field `{ isVerified: true }` -> **PERMISSION_DENIED**.
4. Student A reads `/users/{studentB}/private/info` -> **PERMISSION_DENIED**.
5. Student A lists `/users` without scoping visibility -> **PERMISSION_DENIED** (rule checks `resource.data.visibility != 'private'`).
6. Mentor A reads `/lessonProgress/{studentB_lesson}` where `assignedMentorId != mentorA` -> **PERMISSION_DENIED**.
7. Student tries to inject a 1.5KB string as document ID in `/studyGoals/{longId}` -> **PERMISSION_DENIED**.
8. Student sets `uid: "victimUid"` on `/practiceSubmissions/{subId}` -> **PERMISSION_DENIED**.
9. Student posts `/communityPosts/{postId}` with 20 tags in `tags` array -> **PERMISSION_DENIED**.
10. Student updates `/auditLogs/{logId}` -> **PERMISSION_DENIED**.
11. Student deletes `/mentorNotes/{noteId}` or reads private mentor notes -> **PERMISSION_DENIED**.
12. Student modifies `/supportTickets/{ticketId}` `adminReply` or `status` -> **PERMISSION_DENIED**.
