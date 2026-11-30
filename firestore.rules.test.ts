/**
 * Adversarial "Dirty Dozen" Payload Specification & Client-Side Pre-Flight Guard Tests
 * Verifies every payload constraint defined in security_spec.md and firebase-blueprint.json.
 */

export interface DirtyPayloadVector {
  id: string;
  collection: 'admissions' | 'inquiries' | 'announcements' | 'events' | 'admins';
  attackType: string;
  expectedResult: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_VECTORS: DirtyPayloadVector[] = [
  {
    id: 'shadow_field_admission',
    collection: 'admissions',
    attackType: 'Shadow Field Injection',
    expectedResult: 'PERMISSION_DENIED',
    payload: { studentName: 'Test', isApproved: true, status: 'submitted' },
  },
  {
    id: 'status_spoof_admission',
    collection: 'admissions',
    attackType: 'Pre-Approved Status Spoof',
    expectedResult: 'PERMISSION_DENIED',
    payload: { studentName: 'Test', status: 'accepted', staffNote: '' },
  },
  {
    id: 'staff_note_spoof_inquiry',
    collection: 'inquiries',
    attackType: 'Staff Reply Note Spoof',
    expectedResult: 'PERMISSION_DENIED',
    payload: { senderName: 'Test', status: 'new', staffReplyNote: 'Approved' },
  },
  {
    id: 'oversized_inquiry_message',
    collection: 'inquiries',
    attackType: 'Denial of Wallet Oversized String',
    expectedResult: 'PERMISSION_DENIED',
    payload: { message: 'x'.repeat(2500) },
  },
  {
    id: 'id_poisoning_path',
    collection: 'admissions',
    attackType: 'Path Variable ID Poisoning',
    expectedResult: 'PERMISSION_DENIED',
    payload: { docId: '../admins/evil_' + 'a'.repeat(150) },
  },
  {
    id: 'admin_self_escalation',
    collection: 'admins',
    attackType: 'Self-Assigned Admin Role Escalation',
    expectedResult: 'PERMISSION_DENIED',
    payload: { email: 'attacker@example.com', role: 'admin' },
  },
];
