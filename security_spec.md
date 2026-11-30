# Jill Barham TSS — Firestore Security Specification

## 1. Data Invariants
1. **Announcements, Events, and Programs** are public-read campus catalog collections; only verified administrators (`isAdmin()`) may create, update, or delete them.
2. **Admissions Applications** (`/admissions/{applicationId}`) and **Inquiries** (`/inquiries/{inquiryId}`) contain guardian/student PII (emails, phone numbers, residential villages). Anyone may `create` a valid submission with initial status (`submitted` / `new`) and empty staff notes (`staffNote == ""` / `staffReplyNote == ""`), while `get`, `list`, `update`, and `delete` are strictly restricted to verified administrators (`isAdmin()`), or to the verified signed-in owner for their own `get` record (`applicantUid == request.auth.uid`).
3. **Admin Roles** (`/admins/{userId}`) are readable only by the signed-in user for their own doc or by an existing bootstrapped/verified admin, and writable only by a bootstrapped admin (`remerafrank@gmail.com` with `email_verified == true`), preventing privilege escalation.
4. **Temporal & Structural Integrity**: All string fields have bounded `.size()`, all document IDs satisfy `^[a-zA-Z0-9_\-]+$`, all writes use strict `hasAll`/`hasOnly` or `affectedKeys().hasOnly()`, and `createdAt`/`updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (Must All Be Denied)
1. **Shadow Field Injection on Admission Create**: Adding `isApproved: true` or `role: "admin"` to `/admissions/{id}`.
2. **Pre-Approved Status Spoof on Admission Create**: Submitting `/admissions/{id}` with `status: "accepted"` instead of `"submitted"`.
3. **Staff Note Spoof on Inquiry Create**: Submitting `/inquiries/{id}` with `staffReplyNote: "Approved"` instead of `""`.
4. **Unverified Admin Email Spoof**: Accessing `/inquiries` with `token.email == "remerafrank@gmail.com"` and `email_verified == false`.
5. **PII Cross-User Read**: Signed-in non-admin user attempting `get` on another family's `/admissions/{otherId}`.
6. **PII Blanket List Scrape**: Non-admin authenticated user attempting `list` on `/inquiries` or `/admissions`.
7. **Self-Assigned Admin Escalation**: Regular user attempting `create` on `/admins/{ownUid}`.
8. **ID Poisoning**: Attempting `create` with a 200-character or special-character document ID (`../admins/evil`).
9. **Oversized String Denial-of-Wallet**: Submitting an inquiry `message` exceeding 2000 characters.
10. **Immutable Timestamp Tampering**: Creating or updating a record with backdated `createdAt` or mismatched `updatedAt != request.time`.
11. **Applicant UID Spoofing**: Signed-in user creating `/admissions/{id}` with `applicantUid` set to another user's UID.
12. **Public Mutation of Campus Events**: Unauthenticated or non-admin user attempting `update` or `delete` on `/events/{eventId}` or `/announcements/{id}`.
