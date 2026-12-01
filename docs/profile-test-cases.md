Create Profile

Test Case: ✅ Valid

Method & Endpoint: POST /profile/me

Auth Token: CANDIDATE (complete profile)

Request Body: { "bio": "Backend engineer specializing in Node.js and PostgreSQL.", "skills": ["Node.js", "TypeScript", "PostgreSQL"] }

Expected Status & Behavior: 201 Created — returns profile

Test Case: ❌ Partial - No Resume

Method & Endpoint: Post /profile/me

Auth Token: CANDIDATE

Request Body: { "bio": "Backend engineer specializing in Node.js and PostgreSQL.", "skills": ["Node.js", "TypeScript", "PostgreSQL"] }

Expected Status & Behavior: 201 Created - returns profile with resume_Url: null. (Great for testing POST /job/:id/apply -> 400 Bad Request before uploading a resume!)

Test Case: ❌ Duplicate

Method & Endpoint: Post /profile/me

Auth Token: CANDIDATE (same user)

Request Body: { "skills": ["React"] }

Expected Status & Behavior: 409 Conflict ("Profile already exists for this user")

Test Case: ❌ Invalid data

Method & Endpoint: POST /profile/me

Auth Token: CANDIDATE (new user)

Request Body: { "skills": ["Node.js", "node.js"] } (or empty [])

Expected Status & Behavior: 400 / 422 ValidationError ("Duplicate skills are not allowed" / "Please add at least one skill")

Update Profile

Test Case: ✅ Owner

Method & Endpoint: PATCH /profile/me

Auth Token: CANDIDATE

Request Body: { "location": "Abuja, Nigeria", "years_of_experience": 0, "resume_Url": "https://example.com" }

Expected Status & Behavior: 200 OK — returns updated profile. (Verifies years_of_experience: 0 is accepted.)

Test Case: ❌ Non-owner

Method & Endpoint: PATCH /profile/me

Auth Token: CANDIDATE (another user)

Request Body: { "location": "Abuja, Nigeria", "years_of_experience": 0, "resume_Url": "https://example.com" }

Expected Status & Behavior: 403 Unauthorized You don't have access

Get Profile

3b Get My Profile (Complete) GET /profile/me CANDIDATE (after update) — 200 OK — returns profile with isComplete: true (confirms 0 years doesn't trigger falsy bug)

Test Case: ✅ Existing

Method & Endpoint: GET /profile/me

Auth Token: CANDIDATE (after update)

Request Body: -

Expected Status & Behavior: 200 OK - returns profile with isComplete: true

Test Case: Incomplete

Method & Endpoint: GET /profile/me

Auth Token: CANDIDATE (partial profile) - 200 OK - returns profile with isComplete: false

Test Case: ❌ Missing

Method & Endpoint: GET /profile/me

Auth Token: CANDIDATE (No profile yet)

Request Body: -

Expected Status & Behavior: 404 Not Found ("Profile not found")

Test Case: ✅ Employer View Candidate

Method & Endpoint: GET /profile/:candidateUserId

Auth Token: EMPLOYER

Request Body: -

Expected Status & Behavior: 200 OK — returns candidate's profile with isComplete: true

Test Case: ❌ Candidate Blocked from Viewing Others

Method & Endpoint: GET /profile/:otherUserId CANDIDATE

Auth Token: CANDIDATE

Request Body: -

Expected Status & Behavior: 403 Forbidden (blocked by restrictTo("EMPLOYER", "ADMIN"))

Test Case: ❌ Employer Blocked from /me Routes

Method & Endpoint: POST /profile/me or GET /profile/me

Auth Token: EMPLOYER

Request Body: { "skills": ["Management"] }

Expected Status & Behavior: 403 Forbidden (blocked by restrictTo("CANDIDATE"))

Test Case: Delete My Profile

Method & Endpoint: DELETE /profile/me

Auth Token: CANDIDATE

Request Body: —

Expected Status & Behavior: 200 OK ("Profile deleted successfully") — subsequent GET /profile/me returns 404 Not Found

Resume Validation (Not tested yet)

Test Case: ✅ Valid URL

Method & Endpoint:

Auth Token: CANDIDATE (new user)

Request Body:

Expected Status & Behavior:

Test Case: ❌ Invalid URL

Method & Endpoint:

Auth Token: CANDIDATE (new user)

Request Body:

Expected Status & Behavior:

Postman Test Matrix (/talenthub/api/v1/profile)

# Test Case Method & Endpoint Auth Token Request Body Expected Status & Behavior

---

Upload Resume

Test Case: Upload: ❌ No Profile

Method & Endpoint: PATCH /profile/me/resume

Auth / Pre-condition: CANDIDATE (no profile created yet)

Request Body: resume: sample.pdf (< 5MB)

Expected Status & Verification: 404 Not Found ("Profile not found"). Verify Cloudinary Media Library has no uploaded file for this user.

---

Test Case: Upload: ❌ Missing File

Method & Endpoint: PATCH /profile/me/resume

Auth / Pre-condition: CANDIDATE (with profile)

Request Body: (Empty form-data, no resume key)

Expected Status & Verification: 400 Bad Request ("Resume file is required")

---

Test Case: Upload: ❌ Wrong Type

Method & Endpoint: PATCH /profile/me/resume

Auth / Pre-condition: CANDIDATE (with profile)

Request Body: resume: image.png or notes.txt

Expected Status & Verification: 400 Bad Request ("Invalid file type. Only PDF, DOC, and DOCX resumes are allowed")

---

Test Case: Upload: ❌ Too Large

Method & Endpoint: PATCH /profile/me/resume

Auth / Pre-condition: CANDIDATE (with profile)

Request Body: resume: large.pdf (> 5MB)

Expected Status & Verification: 400 Bad Request ("Resume file size cannot exceed 5MB")

---

Test Case: Upload: ✅ Valid PDF

Method & Endpoint: PATCH /profile/me/resume

Auth / Pre-condition: CANDIDATE (profile has bio, location, years_of_experience, skills, resume_Url: null)

Request Body: resume: resume_v1.pdf (< 5MB)

Expected Status & Verification: 200 OK — returns profile with resume*Url: "https://cloudinary.com*<userId>.pdf". Save this URL/version timestamp (v1...).

---

Test Case: Upload: ✅ Profile Becomes Complete

Method & Endpoint: Get /profile/me/

Auth / Pre-condition: CANDIDATE (immediately after uploading valid POF)

Request Body: -

Expected Status & Verification: 200 OK — isComplete flips from false -> true

---

Test Case: Replace: ✅ Existing Resume Replaced

Method & Endpoint: PATCH /profile/me/resume

Auth / Pre-condition: CANDIDATE (immediately after uploading valid POF)

Request Body: resume: resume_v2.pdf (< 5MB)

Expected Status & Verification: 200 OK — returns resume*Url with a new version timestamp (v2...) and same public_id (resume*<userId>)

---

Test Case: Replace: ✅ Cloudinary Old Asset Replaced

Method & Endpoint: (Check Cloudinary Dashboard & old v1 URL)

Auth / Pre-condition: -

Request Body: -

Expected Status & Verification: In Cloudinary Media Library (talenthub/resumes), only 1 file (resume\_<userId>) exists (not 2). Opening the new v2 URL displays resume_v2.pdf.

---

Test Case: Delete: ❌ Blocked by Active Application

Method & Endpoint: DELETE /profile/me/resume

Auth / Pre-condition: CANDIDATE (with a PENDING application)

Request Body: -

Expected Status & Verification: 400 Bad Request ("Cannot delete your resume while you have active job applications")

---

Test Case: Delete: ✅ Resume Deleted

Method & Endpoint: DELETE /profile/me/resume

Auth / Pre-condition: CANDIDATE (no active applications)

Request Body: -

Expected Status & Verification: 200 OK ("Resume deleted successfully"). Verify in Cloudinary Media Library that resume\_<userId> is gone.

---

Test Case: Delete: ✅ Profile Completeness Changes

Method & Endpoint: GET /profile/me

Auth / Pre-condition: CANDIDATE (immediately after testing no active applications)

Request Body: -

Expected Status & Verification: 200 OK — resume_Url is null and isComplete flips from true -> false
