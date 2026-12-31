// Reference adversarial test matrix corresponding to security_spec.md
// Verifies the 12 Dirty Dozen payloads against Firestore rules invariants.

export interface AdversarialCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email?: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  { id: 1, name: 'Unauthenticated list on subscribers', collection: 'subscribers', operation: 'list', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unauthenticated create on leaderboard', collection: 'leaderboard/userA', operation: 'create', auth: null, payload: { userId: 'userA' }, expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Identity spoofing (uid mismatch)', collection: 'subscribers/userB', operation: 'create', auth: { uid: 'userA', email: 'a@example.com', email_verified: true }, payload: { uid: 'userB' }, expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Privilege escalation self-assign tier1_developer/developer', collection: 'subscribers/userA', operation: 'create', auth: { uid: 'userA', email: 'attacker@example.com', email_verified: true }, payload: { uid: 'userA', role: 'tier1_developer', status: 'active' }, expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Non-founder or sub-developer write on moderator_emails', collection: 'moderator_emails/mod@example.com', operation: 'create', auth: { uid: 'tier1Uid', email: 'subdev@example.com', email_verified: true }, payload: { email: 'mod@example.com', role: 'tier1_developer', permissions: { canManageSubDevelopers: true } }, expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Shadow field injection (isAdmin)', collection: 'leaderboard/userA', operation: 'create', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { userId: 'userA', isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Resource exhaustion string > 60 chars', collection: 'leaderboard/userA', operation: 'create', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { userId: 'userA', displayName: 'x'.repeat(120) }, expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Non-moderator write on broadcasts', collection: 'broadcasts/b1', operation: 'create', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { id: 'b1', title: 'Spam' }, expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Subscriber modifying own role or status', collection: 'subscribers/userA', operation: 'update', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { role: 'tier2_developer', status: 'active' }, expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Forged client timestamp', collection: 'community_messages/m1', operation: 'create', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { id: 'm1', createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Immutable createdAt mutation on update', collection: 'leaderboard/userA', operation: 'update', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { createdAt: '2026-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Cross-user read on subscribers PII', collection: 'subscribers/userA', operation: 'get', auth: { uid: 'userB', email: 'b@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
  { id: 13, name: 'Subscriber write or XSS URL injection in section_resources', collection: 'section_resources/r1', operation: 'create', auth: { uid: 'userA', email: 'user@example.com', email_verified: true }, payload: { id: 'r1', section: 'library_books', resourceType: 'link', title: 'X', url: 'javascript:alert(1)' }, expected: 'PERMISSION_DENIED' },
  { id: 14, name: 'Education sub-developer modifying tv_live in section_resources', collection: 'section_resources/r2', operation: 'create', auth: { uid: 'eduSubDev', email: 'edu@example.com', email_verified: true }, payload: { id: 'r2', section: 'tv_live', resourceType: 'media', title: 'Hijack' }, expected: 'PERMISSION_DENIED' },
];
