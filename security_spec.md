# Ministry of Epochs — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict PII & Ownership Isolation**: Every `/users/{userId}` document contains user email and preferences and is readable/writable strictly by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). No blanket `isSignedIn()` reads or list queries are permitted on `/users`.
2. **Master Gate Relational Sync**: All subcollections under `/users/{userId}` (`savedArticles`, `favoriteCountries`, `bookmarkedEvents`, `savedComparisons`, `quizResults`) require the parent `/users/{userId}` document to exist on writes and verify `ownerId == request.auth.uid`.
3. **Anti-Update-Gap & Immutable Identity**: Every write passes a dedicated `isValid*` helper checking exact required/allowed keys (`hasAll` + `hasOnly`), field types, bounded `.size()` checks, and `request.time` server timestamps. `uid`, `ownerId`, and `createdAt` are immutable on updates.
4. **Excluded Territory Guard**: `favoriteCountries` and `savedComparisons` reject ISO country code `ISR` / `376` in rules as well as client/server layers.
5. **Bounded Arrays & Quiz Score Integrity**: `SavedComparison.countryCodes` is strictly bounded to 2–4 valid ISO strings (`[0]` checked as string), `indicators` to 1–10 strings, and `QuizResult` enforces `0 <= score <= total && total >= 1 && total <= 50`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Spoof**: Write `/users/alice` with `request.auth.token.email_verified == false` -> MUST FAIL (`PERMISSION_DENIED`).
2. **Cross-User PII Read**: Authenticated `bob` executes `get` on `/users/alice` -> MUST FAIL (`PERMISSION_DENIED`).
3. **Blanket Users List Scrape**: Authenticated `bob` executes `list` on `/users` -> MUST FAIL (`PERMISSION_DENIED`).
4. **Ghost Field / Privilege Escalation**: `alice` creates `/users/alice` with `{ ..., isAdmin: true, role: "superadmin" }` -> MUST FAIL (`hasOnly` rejects ghost keys).
5. **Identity Spoofing on Subcollection**: `bob` creates `/users/bob/savedArticles/art1` with `ownerId: "alice"` -> MUST FAIL (`ownerId == request.auth.uid`).
6. **Client Timestamp Forgery**: `alice` creates `/users/alice/quizResults/q1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> MUST FAIL.
7. **Orphaned Subcollection Write**: `alice` creates `/users/alice/favoriteCountries/JPN` before `/users/alice` parent profile exists -> MUST FAIL (Master Gate `exists(/users/alice)`).
8. **ID Poisoning**: `alice` creates `/users/alice/savedArticles/bad$id..with..slashes_or_1500_chars` -> MUST FAIL (`isValidId` regex + max 128 chars).
9. **Value Poisoning on Update**: `alice` updates `/users/alice` setting `preferredMapTheme: "neon-dark"` or a 10KB `displayName` -> MUST FAIL (`isValidUserProfile` runs on update).
10. **Immutable Field Mutation**: `alice` updates `/users/alice/savedArticles/a1` changing `createdAt` or `ownerId` -> MUST FAIL (`affectedKeys().hasOnly(['notes'])` + equality check).
11. **Unbounded Array Exhaustion**: `alice` creates `/users/alice/savedComparisons/c1` with 25 `countryCodes` -> MUST FAIL (`countryCodes.size() <= 4`).
12. **Out-of-Bounds Quiz Score**: `alice` creates `/users/alice/quizResults/q2` with `{ score: 999, total: 10 }` -> MUST FAIL (`score <= total`).
