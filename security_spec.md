# Security Specification & TDD Plan

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside the declared application collections is unconditionally denied.
2. **Founder-Only Root Developer Exclusivity**: `isDeveloper()` strictly requires `request.auth != null && request.auth.token.email == 'khoulyoum@gmail.com' && request.auth.token.email_verified == true`. Only `isDeveloper()` can create, update, or delete `/moderator_emails/{emailId}` or appoint `tier1_developer` / `tier2_developer` / `super_admin` / `moderator` / `editor` roles.
3. **Sub-Developer Non-Escalation**: Appointed `tier1_developer` and `tier2_developer` accounts derive granular boolean capabilities from `/moderator_emails/{email}.permissions`, with `canManageSubDevelopers` strictly locked to `false` in schema validation. Sub-developers cannot modify `/moderator_emails`, delete `/subscribers`, or alter Founder/Tier1 roles.
4. **Verified Google Account**: All writes across collections require `request.auth != null && request.auth.token.email_verified == true`.
5. **Zero PII Leakage**: `/leaderboard/{userId}` and `/public_participants/{uid}` forbid email/PII; `/subscribers/{userId}` reads are restricted strictly to self (`request.auth.uid == userId`), `isDeveloper()`, or authorized staff.
6. **Privilege Escalation Prevention**: Subscribers creating `/subscribers/{uid}` must have `role == 'subscriber'` (or `'developer'` ONLY when `isDeveloper()`) and `status == 'active'`.
7. **Immutable Timestamps & Keys**: `createdAt`/`joinedAt` and owner UIDs are immutable after creation; `request.time` is strictly enforced on create and update.
8. **Secure List Queries**: No blanket `isSignedIn()` list without owner/status/developer checks; `allow list` avoids `get()`/`exists()` O(n) amplification.

9. **Universal Section Resources (`/section_resources/{resourceId}`)**: Read access restricts unpublished drafts strictly to Founder/permitted sub-developers; writes require `isDeveloper()` or explicit section permission (`canManageContent`, or `canManageEducation` for `algeria_education`, or `canManageChannels` for broadcast/media sections) plus `https?://` URL sanitization and `fullContent` bounds (`<= 12000` chars).

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read or list on `/leaderboard` or `/subscribers`.
2. Unauthenticated write to `/leaderboard/userA` or `/subscribers/userA`.
3. Spoofed `userId` (`docId = userA`, payload `userId = userB`).
4. Self-assigning `role: 'developer'`, `'tier1_developer'`, `'tier2_developer'`, or `'moderator'` on `/subscribers/userA` from a non-developer email.
5. Non-founder (including `tier1_developer` or `super_admin`) attempting to add/modify `/moderator_emails/attacker@example.com` or setting `permissions.canManageSubDevelopers: true`.
6. Shadow field injection (`isAdmin: true` or ghost field) on any collection.
7. Missing required field or oversized string exceeding blueprint `maxLength`.
8. Unverified email (`email_verified: false`) attempting `create` or `update`.
9. Suspended subscriber attempting to post in `/community_messages`.
10. Regular subscriber or unpermitted sub-developer attempting to alter `/platform_config/feature_flags` or `/platform_config/app_updates`.
11. Client-forged `createdAt` / `joinedAt` / `updatedAt` not matching `request.time`.
12. Cross-user access or listing on `/users/{userA}/private/{docId}` or `/subscribers/{userA}` by `userB`.
13. Regular subscriber or unauthorized staff inserting a `javascript:` URL or creating/deleting `/section_resources/{resourceId}` without Founder/permitted role.
