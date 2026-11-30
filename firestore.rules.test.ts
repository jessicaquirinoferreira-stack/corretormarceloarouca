/**
 * Security Rules Specification Verification (Dirty Dozen Test Cases)
 * Reference specification for /firestore.rules adversarial payloads.
 */
export const dirtyDozenCases = [
  { id: 1, name: 'Unauthenticated Lead Scraping', operation: 'LIST /leads', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Spoofed Admin Email Unverified', operation: 'GET /leads/lead-1', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Lead Without LGPD Consent', operation: 'CREATE /leads/l1', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Lead Status Bypass on Create', operation: 'CREATE /leads/l2', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow Field Injection on Lead', operation: 'CREATE /leads/l3', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Public Draft Property Leak', operation: 'GET /properties/p1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Unauthorized Property Creation', operation: 'CREATE /properties/p2', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Invalid Document ID Poisoning', operation: 'CREATE /leads/..etc', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Client Timestamp Forgery', operation: 'CREATE /leads/l4', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Immutable createdAt Tampering', operation: 'UPDATE /properties/p1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Self-Admin Escalation', operation: 'CREATE /admins/attacker', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unbounded Array Exhaustion', operation: 'CREATE /properties/p3', expected: 'PERMISSION_DENIED' },
];
