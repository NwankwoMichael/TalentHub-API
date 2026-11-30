Bookmark Job

Test Case: ✅ Valid

Method & Endpoint: POST /jobs/:activeJobId/bookmark

Auth Token: CANDIDATE

Expected Status & Behavior: 201 Created - returns bookmark (id, userId, jobId)

---

Test Case: ❌ Duplicate

Method & Endpoint: POST /jobs/:activeJobId/bookmark

Auth Token: CANDIDATE (same user)

Expected Status & Behavior: 409 Conflict ("Job is already bookmarked")

---

Test Case: ❌ Closed Job

Method & Endpoint: POST /jobs/:closeJobId/bookmark

Auth Token: CANDIDATE

Expected Status & Behavior: 400 Bad Request ("Can't bookmark CLOSED or EXPIRED jobs")

---

Test Case: ❌ Non Existent Job

Method & Endpoint: POST /jobs/:randomUuid/bookmark

Auth Token: CANDIDATE

Expected Status & Behavior: 404 Not Found ("Job not found")

---

Test Case: ❌ Add bookmark (Employer)

Method & Endpoint: POST /jobs/:activeJobId/bookmark

Auth Token: EMPLOYER

Expected Status & Behavior: 403 Forbidden (blocked by restrictTo("CANDIDATE))

---

List Bookmarks

Test Case: ✅ My Bookmarks (Candidate)

Method & Endpoint: GET /bookmarks/me?page=1&limit=10

Auth Token: CANDIDATE

Expected Status & Behavior: 200 OK - returns bookmarks (with nested job + company) and pagination

---

Test Case : ✅ My Bookmarks (filtered)

Method & Endpoint: GET /bookmarks/me?location=REMOTE&workType=FULLTIME

Auth Token: CANDIDATE

Expected Status & Behavior: 200 OK - returns only matching bookmarked jobs

---

Test Case : ❌ My Employer

Method & Endpoint: GET /bookmarks/me?page=1&limit=10

Auth Token: EMPLOYER

Expected Status & Behavior: 403 Forbidden (blocked by restrictTo("CANDIDATE))

---

Delete Bookmark

Test Case: ✅ Owner

Method & Endpoint: DELETE /jobs/:activeJobId/bookmark

Auth Token: CANDIDATE

Expected Status & Behavior: 200 OK ("Bookmark renoved successfully")

---

Test Case: ❌ (Not Found)

Method & Endpoint: DELETE /jobs/:activeJobId/bookmark

Auth Token: CANDIDATE (already removed)

Expected Status & Behavior: 404 Not Found ("Bookmark not found")

---

Test Case: ❌ Non-owner

Method & Endpoint: DELETE /jobs/:activeJobId/bookmark

Auth Token: CANDIDATE (different user)

Expected Status & Behavior: 403 Forbidden (blocked by restrictTo("CANDIDATE))

---

Role Guard

Test Case: Role Guard (EMPLOYER Blocked)

Method & Endpoint: DELETE /jobs:activeJobId/bookmark/bookmark/me

Auth Token: EMPLOYER

Expected Status & Behavior: 403 Forbidden (blocked by restrictTo("CANDIDATE))
