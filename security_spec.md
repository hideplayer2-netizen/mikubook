# Security Specification — 하츠네 미쿠 게시판 (Public Bulletin Board)

## 1. Data Invariants
1. **No-Login Public Append-Only Board**: `/posts/{postId}` allows unauthenticated visitors to read and create new posts only. Updates and deletes are strictly forbidden (`allow update, delete: if false;`) to prevent tampering with or erasing others' posts.
2. **Strict Schema & Zero Shadow Fields**: Every document must contain **exactly** the four fields `title`, `author`, `content`, and `createdAt`. Any extra/ghost field is rejected.
3. **Bounded String Lengths & Non-Empty Content**:
   - `title`: string, 1–80 chars, contains non-whitespace.
   - `author`: string, 1–30 chars, contains non-whitespace.
   - `content`: string, 1–3000 chars, contains non-whitespace.
4. **Server-Authoritative Timestamps**: `createdAt` must strictly equal `request.time`. Client-supplied past or future timestamps are rejected.
5. **Path Variable Hardening**: Single-document `get` and `create` require `isValidId(postId)` (`^[a-zA-Z0-9_\-]+$`, length 1–128).
6. **Bounded Queries**: `allow list` enforces `request.query.limit <= 100`.
7. **Zero PII Storage**: No email addresses, phone numbers, IP addresses, or auth tokens are collected or stored.
8. **Default Deny Safety Net**: All other paths are denied by default.
