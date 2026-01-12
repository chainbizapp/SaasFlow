# Quickstart: User Authentication & Multi-Tenant Company System

**Feature**: 003-user-auth-company  
**Purpose**: Developer guide for testing authentication and company management locally

## Prerequisites

- PostgreSQL running on port 5433 (Docker container from feature 002)
- .NET 10 SDK installed
- Angular CLI installed
- Backend and frontend running:
  - Backend: `dotnet run --project backend/src/LeaveFlow.Api/LeaveFlow.Api.csproj`
  - Frontend: `cd frontend && ng serve`

## Quick Test Flows

### 1. Company Registration (First User)

**Goal**: Create a new company and admin account

**Steps**:

1. Navigate to registration page:
   ```
   http://localhost:4200/register
   ```

2. Fill out the registration form:
   - Company Name: "Test Company"
   - Email: "admin@test.com"
   - Password: "TestPass123"
   - Full Name: "Test Admin"
   - Job Title: "CEO" (optional)

3. Click "Register"

**Expected Result**:
- ✅ Redirect to dashboard automatically (logged in)
- ✅ JWT token stored in localStorage
- ✅ User sees company name in header
- ✅ Database has new Company and User records

**API Call** (for manual testing):
```bash
curl -X POST http://localhost:5229/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Company",
    "email": "admin@test.com",
    "password": "TestPass123",
    "fullName": "Test Admin",
    "jobTitle": "CEO"
  }'
```

**Success Response**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@test.com",
    "fullName": "Test Admin",
    "jobTitle": "CEO",
    "role": "Admin",
    "company": {
      "id": 1,
      "name": "Test Company"
    }
  }
}
```

---

### 2. Login (Returning User)

**Goal**: Authenticate with existing credentials

**Steps**:

1. Navigate to login page:
   ```
   http://localhost:4200/login
   ```

2. Enter credentials:
   - Email: "admin@test.com"
   - Password: "TestPass123"

3. Click "Login"

**Expected Result**:
- ✅ Redirect to dashboard
- ✅ JWT token stored in localStorage
- ✅ User sees their leave balances and requests

**API Call**:
```bash
curl -X POST http://localhost:5229/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "TestPass123"
  }'
```

---

### 3. Create Invitation Link (Admin Only)

**Goal**: Company admin generates invitation for new team member

**Steps**:

1. Login as admin (from Test Flow 2)

2. Navigate to team management page:
   ```
   http://localhost:4200/dashboard/team
   ```

3. Click "Invite Team Member"

4. Copy the generated invitation URL

**Expected Result**:
- ✅ Invitation URL displayed: `http://localhost:4200/invite/register?token=<UUID>`
- ✅ Database has new Invitation record
- ✅ Expiration set to 7 days from now

**API Call**:
```bash
# Get JWT token from localStorage or previous login
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:5229/api/invitations \
  -H "Authorization: Bearer $TOKEN"
```

**Success Response**:
```json
{
  "id": 1,
  "token": "123e4567-e89b-12d3-a456-426614174000",
  "inviteUrl": "http://localhost:4200/invite/register?token=123e4567-e89b-12d3-a456-426614174000",
  "createdAt": "2026-01-12T10:00:00Z",
  "expiresAt": "2026-01-19T10:00:00Z",
  "isUsed": false,
  "usedBy": null
}
```

---

### 4. Register via Invitation (New Team Member)

**Goal**: New user joins company using invitation link

**Steps**:

1. Open invitation URL in browser (from Test Flow 3):
   ```
   http://localhost:4200/invite/register?token=<UUID>
   ```

2. Fill out registration form:
   - Company Name: (pre-filled/hidden - comes from invitation)
   - Email: "employee@test.com"
   - Password: "EmpPass123"
   - Full Name: "Test Employee"
   - Job Title: "Engineer" (optional)

3. Click "Join Company"

**Expected Result**:
- ✅ User created with CompanyId from invitation
- ✅ User role set to "Employee" (not Admin)
- ✅ Invitation marked as used
- ✅ User automatically logged in
- ✅ Redirect to dashboard

**API Call**:
```bash
curl -X POST http://localhost:5229/api/auth/register-invite \
  -H "Content-Type: application/json" \
  -d '{
    "token": "123e4567-e89b-12d3-a456-426614174000",
    "email": "employee@test.com",
    "password": "EmpPass123",
    "fullName": "Test Employee",
    "jobTitle": "Engineer"
  }'
```

---

## Testing Edge Cases

### Test: Expired Invitation

1. Create invitation
2. Manually update `ExpiresAt` in database to past date:
   ```sql
   UPDATE "Invitations" 
   SET "ExpiresAt" = NOW() - INTERVAL '1 day' 
   WHERE "Token" = '<UUID>';
   ```
3. Try to use invitation link

**Expected**: Error message "This invitation has expired. Please contact your company admin for a new invitation."

---

### Test: Used Invitation

1. Complete Test Flow 4 (register via invitation)
2. Try to use the same invitation link again

**Expected**: Error message "This invitation has already been used."

---

### Test: Duplicate Email

1. Complete Test Flow 1 (register company)
2. Try to register again with same email

**Expected**: Error message "This email is already registered."

---

### Test: Invalid Password

1. Try to login with wrong password

**Expected**: Error message "Invalid email or password." (generic for security)

---

### Test: Company Data Isolation

1. Register two companies (Test Flow 1, different emails)
2. Login as Company A admin
3. Create leave request as Company A user
4. Login as Company B user
5. View leave requests

**Expected**: Company B user sees NO leave requests from Company A

**SQL Verification**:
```sql
-- Check that user belongs to correct company
SELECT u."Email", c."Name" 
FROM "Users" u 
JOIN "Companies" c ON u."CompanyId" = c."Id"
WHERE u."Email" = 'employee@test.com';

-- Verify leave requests are scoped to company
SELECT lr.*, u."Email", c."Name"
FROM "LeaveRequests" lr
JOIN "Users" u ON lr."UserId" = u."Id"
JOIN "Companies" c ON u."CompanyId" = c."Id"
WHERE c."Name" = 'Test Company';
```

---

## Troubleshooting

### Issue: "Role postgres does not exist"
**Solution**: Check PostgreSQL container is running on port 5433. Run:
```bash
docker ps | grep postgres
```

### Issue: JWT token not attached to requests
**Solution**: Check browser console for errors. Verify token is in localStorage:
```javascript
console.log(localStorage.getItem('auth_token'));
```

### Issue: CORS error when calling API
**Solution**: Verify backend CORS is configured for `http://localhost:4200`. Check `Program.cs`:
```csharp
builder.Services.AddCors(options => {
    options.AddDefaultPolicy(policy => {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});
```

### Issue: "Cannot read properties of undefined (companyId)"
**Solution**: JWT token might be missing company claim. Check token payload:
```javascript
// Decode JWT (paste token from localStorage)
const token = localStorage.getItem('auth_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload); // Should have companyId claim
```

---

## Database Inspection

**View all companies**:
```sql
SELECT * FROM "Companies";
```

**View all users with company names**:
```sql
SELECT u."Id", u."Email", u."FullName", u."Role", c."Name" AS "CompanyName"
FROM "Users" u
JOIN "Companies" c ON u."CompanyId" = c."Id";
```

**View all invitations**:
```sql
SELECT i."Token", c."Name" AS "CompanyName", i."CreatedAt", i."ExpiresAt", i."IsUsed"
FROM "Invitations" i
JOIN "Companies" c ON i."CompanyId" = c."Id";
```

**Check invitation expiration**:
```sql
SELECT 
    "Token",
    "ExpiresAt" < NOW() AS "IsExpired",
    "IsUsed",
    CASE 
        WHEN "IsUsed" THEN 'Used'
        WHEN "ExpiresAt" < NOW() THEN 'Expired'
        ELSE 'Valid'
    END AS "Status"
FROM "Invitations";
```

---

## Next Steps

After completing these test flows, you should have:
- ✅ A registered company with admin user
- ✅ Working login/logout flow
- ✅ Invitation system generating valid links
- ✅ New employees joining via invitations
- ✅ Complete data isolation between companies

Ready to implement real features! Proceed to `/speckit.tasks` to generate the implementation task list.
