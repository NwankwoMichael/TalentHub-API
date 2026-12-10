Authentication & Validation Guards (Cross-Cutting)

Test Case: ❌ Unauthenticated access

Method & Endpoint: GET /notifications/me, PATCH /notifications/read-all, PATCH /notifications/:id/read, or DELETE /notifications/:id

Auth Token: Without a Bearer token or expired/malformed JWT

Request Body: -

Expected Status & Behavior: Fails with a 401 Unauthorized Error

---

Test Case: ❌ Invalid UUID params

Method & Endpoint: PATCH /notifications/not-a-uuid/read or DELETE /notifications/123

Auth Token: CANDIDATE (new user)

Request Body: -

Expected Status & Behavior: fails Zod NotificationIdParamSchema validation before hitting the database.

---

Test Case: ❌ Invalid query params

Method & Endpoint: GET /notifications/me?page=0, ?limit=100 (exceeds max 50), or ?unreadOnly=invalid

Auth Token: CANDIDATE (new user)

Request Body: -

Expected Status & Behavior: fails ListNotificationsQuerySchema

---

Inbox, Filtering & Pagination

Test Case: ✅ Empty inbox

Method & Endpoint: GET /notifications/me

Auth Token: CANDIDATE (newly created user with zero notifications)

Request Body: -

Expected Status & Behavior: 200 OK. notifications: [], unreadCount: 0, and pagination: { total: 0, page: 1, limit: 20, totalPages: 0 }

---

Test Case: ✅ Ordering & unread badge

Method & Endpoint:

Auth Token: CANDIDATE / EMPLOYER (When a user has 3 notifications (2 unread, 1 read))

Request Body: -

Expected Status & Behavior: 200 OK, Returns all notifications (both read and unread), verifying our string-to-boolean query transform doesn't accidentally filter out read items.

---

Test Case: ✅ Pagination

Method & Endpoint: GET /notifications/me?page=2&limit=2

Auth Token: CANDIDATE / EMPLOYER (With 5 notifications)

Request Body: -

Expected Status & Behavior: 200 OK, returns items 3–4, totalPages: 3, and accurate unreadCount across the entire inbox (not just the current page)

---

Test Case: ✅ Data isolation

Method & Endpoint:

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: User A never sees notifications belonging to User B

---

Single Read + Ownership

Test Case: ✅ Happy path

Method & Endpoint: PATCH /notifications/:id/read

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: 200 OK. Marks an unread notification as isRead: true, populates readAt with a valid timestamp, and decrements the user's unreadCount on subsequent GET /notifications/me calls

---

Test Case: ✅ Idempotency

Method & Endpoint: PATCH /notifications/:id/read

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: Calling PATCH /notifications/:id/read a second time on an already-read notification succeeds without error and preserves the original readAt timestamp

---

Test Case: ❌ Non-existent notification

Method & Endpoint: PATCH /notifications/:id/read

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: (404 Not Found): Valid UUID that does not exist in PostgreSQL returns 404.

---

Test Case: ❌ Cross-user-access

Method & Endpoint: PATCH /notifications/:id/read

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: (403 Forbidden):User A attempting to mark User B's notification as read is rejected with 403, and User B's notification remains isRead: false.

---

BULK READ

Test Case: ✅ Happy path

Method & Endpoint: PATCH /notifications/read-all

Auth Token: CANDIDATE / EMPLOYER ( User with 3 unread and 1 read notification)

Request Body: -

Expected Status & Behavior: 200 OK: receives updatedCount: 3; all notifications now have isRead: true and readAt !== null, and unreadCount becomes 0.

---

Test Case: ✅ Zero unread notifications

Method & Endpoint: PATCH /notifications/read-all

Auth Token: CANDIDATE / EMPLOYER (User whose entire notifications are already read)

Request Body: -

Expected Status & Behavior: 200 OK: returns updatedCount: 0 cleanly.

---

Test Case: ✅ User scoping

Method & Endpoint: PATCH /notifications/read-all

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: 200 OK: User A calling the above endpoint does not alter UserB's unread notifications.

---

Dismissal + Ownership

Test Case: ✅ Happy path

Method & Endpoint: DELETE /notifications/:id

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: 200 OK: Deletes the notification from PostgreSQL; subsequent GET /notifications/:id/read returns 404 and GET /notifications/me no longer includes it.

---

Test Case: ❌ Non-existent notification

Method & Endpoint: DELETE /notifications/:id

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: 404 Not Found: Valid UUID not found in DB returns 404.

---

Test Case: ❌ Cross-user deletion

Method & Endpoint: DELETE /notifications/:id

Auth Token: CANDIDATE / EMPLOYER

Request Body: -

Expected Status & Behavior: 403 Forbidden: • User A attempting to delete User B's notification returns 403, and User B's notification remains intact.

---

End-to-End Event Producer -> BullMQ Worker -> DB Flow

Test Case: ✅ User registration (WELCOME)

Method & Endpoint: POST /auth/register

Expected Status & Behavior: enqueues a WELCOME job; once processed by the worker, GET /notifications/me for the new user contains the welcome notification with metadata.role.

---

Test Case: ✅ Job application (APPLICATION_SUBMITTED)

Method & Endpoint: POST /jobs/:jobId/apply

Auth Token: CANDIDATE

Request Body: -

Expected Status & Behavior: creates an APPLICATION_SUBMITTED notification in the Employer's inbox (not the Candidate's) with metadata: { applicationId, jobId, companyId }

---

Test Case: ✅ Status change (APPLICATION_STATUS_CHANGED)

Method & Endpoint: PATCH /applications/:applicationId/status

Auth Token: EMPLOYER

Request Body: -

Expected Status & Behavior: creates an APPLICATION_STATUS_CHANGED notification in the Candidate's inbox with the new status.

---

Test Case: ✅ Application withdrawal (APPLICATION_WITHDRAWN)

Method & Endpoint: PATCH /applications/:applicationId/withdraw

Auth Token: CANDIDATE

Request Body: -

Expected Status & Behavior: • creates an APPLICATION_WITHDRAWN notification in the Employer's inbox.
