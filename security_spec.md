# Security Specification - Kelulusan Digital

## Data Invariants
1. `graduations` document ID must match the `nisn` field within the document.
2. `configs/general` is the sole source of truth for application state.
3. Only verified admins can modify data.

## The "Dirty Dozen" Payloads (Deny Cases)
1. **Anonymous Config Edit**: Unauthenticated user trying to update `configs/general`.
2. **Student Config Edit**: Student (via NISN login) trying to update `configs/general`.
3. **Massive ID Injection**: Trying to create a graduation record with a 2MB string as ID.
4. **NISN Spoofing**: Trying to update someone else's graduation record.
5. **Admin Self-Promotion**: A regular user trying to create a record in `/admins/`.
6. **Data Scraping**: Attempting to `list` all `graduations` without admin privilege.
7. **Invalid Status**: Setting graduation status to something other than the allowed enum.
8. **Shadow Field Injection**: Adding `isPromoted: true` to a graduation record.
9. **Tampering with Timestamps**: Student trying to change `updatedAt`.
10. **Orphaned Graduation**: Creating a graduation record without a valid NISN.
11. **Bypassing Verification**: Admin with unverified email trying to write.
12. **Public Admin Read**: An unauthenticated user reading the `/admins/` collection.

## Test Runner (Conceptual)
```typescript
// firestore.rules.test.ts
// Tests would include:
// - assertFails(updateDoc(configRef, { statusActive: false })) for non-admins
// - assertSucceeds(getDoc(gradRef)) for students with valid NISN
// - assertFails(listDocs(gradCollection)) for non-admins
```
