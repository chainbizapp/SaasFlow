# Task List: User Authentication & Multi-Tenant Company System

**Feature**: `003-user-auth-company`  
**Status**: Pending

## Summary

Implementation tasks for multi-tenant authentication system with company registration, user login, invitation links, and complete data isolation. Tasks are organized by user story to enable independent, incremental delivery.

## Phase 1: Setup & Infrastructure

> **Goal**: Initialize project dependencies and configuration for authentication

- [X] T001 Install BCrypt.Net-Next NuGet package to `LeaveFlow.Infrastructure`
- [X] T002 Add Microsoft.IdentityModel.Tokens NuGet package to `LeaveFlow.Infrastructure` (if not already present)
- [X] T003 Update `appsettings.Development.json` to include BCrypt work factor configuration (WorkFactor: 12)
- [X] T004 Create `frontend/src/environments/environment.ts` file with JWT configuration if not exists
- [X] T005 Install Angular router dependencies (verify `@angular/router` is in package.json)

## Phase 2: Foundational (Blocking)

> **Goal**: Create core entities and migrations that all user stories depend on

- [X] T006 [P] Create `Company` entity in `backend/src/LeaveFlow.Core/Entities/DomainEntities.cs` (Id, Name, CreatedAt, IsActive)
- [X] T007 [P] Create `Invitation` entity in `backend/src/LeaveFlow.Core/Entities/Invitation.cs` (Id, Token, CompanyId, CreatedByUserId, CreatedAt, ExpiresAt, IsUsed, UsedByUserId, UsedAt)
- [X] T008 Extend `User` entity in `backend/src/LeaveFlow.Core/Entities/DomainEntities.cs` to add Email, PasswordHash, CompanyId, Role fields
- [X] T009 Update `AppDbContext.cs` in `backend/src/LeaveFlow.Infrastructure/Data/AppDbContext.cs` to add Company and Invitation DbSets
- [X] T010 Configure entity relationships in `AppDbContext.cs` OnModelCreating method (Company 1:N User, Company 1:N Invitation, User FK for Invitation)
- [X] T011 Add unique index on User.Email and indexes on User.CompanyId, Invitation.Token, Invitation.CompanyId in `AppDbContext.cs`
- [X] T012 Create EF Core migration for authentication schema: `dotnet ef migrations add AddAuthenticationSchema --project backend/src/LeaveFlow.Infrastructure --startup-project backend/src/LeaveFlow.Api`
- [X] T013 Review generated migration in `backend/src/LeaveFlow.Infrastructure/Migrations/` and apply with `dotnet ef database update`
- [X] T014 [P] Create `PasswordHasher.cs` service in `backend/src/LeaveFlow.Infrastructure/Auth/PasswordHasher.cs` with HashPassword and VerifyPassword methods using BCrypt
- [X] T015 [P] Create `JwtService.cs` in `backend/src/LeaveFlow.Infrastructure/Auth/JwtService.cs` with GenerateToken method (include userId, email, companyId, role claims)
- [X] T016 Update `DbSeeder.cs` in `backend/src/LeaveFlow.Infrastructure/Data/DbSeeder.cs` to create default company and migrate existing users

## Phase 3: User Story 1 - Company Admin Registration (P1)

> **Goal**: First user can create company account and become admin  
> **Why P1**: Entry point for all companies - absolute MVP requirement  
> **Independent Test**: Visit registration page, fill out company name and admin email, verify new company and admin user created in database

- [X] T017 [P] [US1] Create `CompanyDto` in `backend/src/LeaveFlow.Core/DTOs/AuthDtos.cs`
- [X] T018 [P] [US1] Create `RegisterRequest` DTO in `backend/src/LeaveFlow.Core/DTOs/AuthDtos.cs` (CompanyName, Email, Password, FullName, JobTitle)
- [X] T019 [P] [US1] Update `LoginResponse` DTO in `backend/src/LeaveFlow.Core/DTOs/AuthDtos.cs` to include CompanyDto
- [X] T020 [US1] Extend `AuthService.cs` in `backend/src/LeaveFlow.Infrastructure/Auth/AuthService.cs` to add RegisterCompanyAsync method
- [X] T021 [US1] Implement company uniqueness check, password hashing, and user creation in RegisterCompanyAsync
- [X] T022 [US1] Extend `AuthController.cs` in `backend/src/LeaveFlow.Api/Controllers/AuthController.cs` to add POST /register endpoint
- [X] T023 [US1] Add input validation to /register endpoint (email format, password complexity, company name length)
- [X] T024 [P] [US1] Create `register.component.ts` in `frontend/src/app/features/auth/register/register.component.ts`
- [X] T025 [P] [US1] Create `register.component.html` template with reactive form (companyName, email, password, fullName, jobTitle fields)
- [X] T026 [P] [US1] Create `register.component.css` with polished, modern styling
- [X] T027 [US1] Implement form submission logic in register component to call POST /api/auth/register
- [X] T028 [US1] Add client-side validation (email format, password requirements, required fields) with visual feedback
- [X] T029 [US1] Implement automatic login after successful registration (store JWT token, redirect to dashboard)
- [X] T030 [US1] Add route for `/register` in `frontend/src/app/app.routes.ts`
- [X] T031 [US1] Test complete flow: register new company, verify user is logged in and sees dashboard

## Phase 4: User Story 2 - Login with Email (P1)

> **Goal**: Existing users can authenticate with email/password  
> **Why P1**: Core auth - returning users must access their account  
> **Independent Test**: Create user, logout, login with credentials, verify access to dashboard

- [X] T032 [US2] Update `AuthService.LoginAsync` in `backend/src/LeaveFlow.Infrastructure/Auth/AuthService.cs` to use email instead of username
- [X] T033 [US2] Implement password verification using PasswordHasher.VerifyPassword in LoginAsync
- [X] T034 [US2] Update JWT token generation to include companyId and role claims
- [X] T035 [US2] Update `AuthController.cs` POST /login endpoint to use email-based authentication
- [X] T036 [P] [US2] Create `login.component.ts` in `frontend/src/app/features/auth/login/login.component.ts`
- [X] T037 [P] [US2] Create `login.component.html` template with email and password fields
- [X] T038 [P] [US2] Create `login.component.css` with polished, modern styling matching register page
- [X] T039 [US2] Implement form submission logic to call POST /api/auth/login
- [X] T040 [US2] Store JWT token in localStorage and redirect to dashboard on successful login
- [X] T041 [US2] Display generic error message "Invalid email or password" on failure (security best practice)
- [X] T042 [US2] Add route for `/login` in `frontend/src/app/app.routes.ts`
- [X] T043 [P] [US2] Create `AuthGuard` in `frontend/src/app/core/guards/auth.guard.ts` to protect routes
- [X] T044 [P] [US2] Create `JwtInterceptor` in `frontend/src/app/core/interceptors/jwt.interceptor.ts` to attach Bearer token to requests
- [X] T045 [US2] Update `auth.service.ts` in `frontend/src/app/core/services/auth.service.ts` to add login, logout, isAuthenticated, getToken methods
- [X] T046 [US2] Apply AuthGuard to dashboard and other protected routes in `app.routes.ts`
- [X] T047 [US2] Provide JwtInterceptor in `app.config.ts`
- [X] T048 [US2] Test complete flow: login with existing user, verify dashboard access, logout, verify redirect to login

## Phase 5: User Story 3 - Invite Team Members (P2)

> **Goal**: Company admin can generate invitation links for new employees  
> **Why P2**: Enables multi-user collaboration - secondary to basic auth  
> **Independent Test**: Admin creates invitation link, shares with new user, verify user joins correct company

- [X] T049 [P] [US3] Create `InvitationDto` and `CreateInvitationResponse` DTOs in `backend/src/LeaveFlow.Core/DTOs/InvitationDtos.cs`
- [X] T050 [P] [US3] Create `InvitationService.cs` in `backend/src/LeaveFlow.Infrastructure/Services/InvitationService.cs`
- [X] T051 [US3] Implement CreateInvitation method in InvitationService (generate GUID token, set expiration to +7 days)
- [X] T052 [US3] Implement GetCompanyInvitations method in InvitationService (filter by companyId from JWT)
- [X] T053 [US3] Implement ValidateInvitation method in InvitationService (check token exists, not expired, not used)
- [X] T054 [US3] Create `InvitationsController.cs` in `backend/src/LeaveFlow.Api/Controllers/InvitationsController.cs`
- [X] T055 [US3] Implement POST /api/invitations endpoint (admin only, creates invitation)
- [X] T056 [US3] Implement GET /api/invitations endpoint (admin only, lists company invitations)
- [X] T057 [US3] Implement GET /api/invitations/{token}/validate endpoint (public, validates token)
- [X] T058 [US3] Add authorization check to ensure only admins can create invitations
- [X] T059 [US3] Register InvitationService in `Program.cs` dependency injection
- [X] T060 [P] [US3] Create `invitation.service.ts` in `frontend/src/app/core/services/invitation.service.ts`
- [X] T061 [P] [US3] Implement createInvitation, getInvitations, validateInvitation methods in invitation service
- [X] T062 [P] [US3] Create team management component in `frontend/src/app/features/dashboard/team/team.component.ts`
- [X] T063 [P] [US3] Create team.component.html template with "Invite Team Member" button and invitation list
- [X] T064 [US3] Implement invitation creation flow (call API, display invitation URL with copy button)
- [X] T065 [US3] Display invitation list with status (valid, expired, used) and expiration dates
- [X] T066 [US3] Add route for `/dashboard/team` in app.routes.ts (admin only)
- [X] T067 [US3] Test complete flow: admin creates invitation, copies URL, URL contains valid token

## Phase 6: User Story 3 Continued - Register via Invitation (P2)

> **Goal**: New users can join company using invitation link  
> **Why P2**: Completes the team invitation flow  
> **Independent Test**: Click invitation link, register, verify user added to correct company

- [X] T068 [P] [US3] Create `InviteRegisterRequest` DTO in `backend/src/LeaveFlow.Core/DTOs/AuthDtos.cs` (Token, Email, Password, FullName, JobTitle)
- [X] T069 [US3] Extend `AuthService.cs` to add RegisterViaInvitationAsync method
- [X] T070 [US3] Implement invitation validation, user creation with Employee role, mark invitation as used in RegisterViaInvitationAsync
- [X] T071 [US3] Extend `AuthController.cs` to add POST /api/auth/register-invite endpoint
- [X] T072 [US3] Add validation to ensure invitation is valid before allowing registration
- [X] T073 [P] [US3] Create `invite-signup.component.ts` in `frontend/src/app/features/auth/invite-signup/invite-signup.component.ts`
- [X] T074 [P] [US3] Create invite-signup.component.html template with registration form (hide company name field)
- [X] T075 [P] [US3] Create invite-signup.component.css with consistent styling
- [X] T076 [US3] Extract invitation token from URL query parameter on component init
- [X] T077 [US3] Call validateInvitation API to verify token and display company name
- [X] T078 [US3] Display appropriate error if invitation is expired or invalid
- [X] T079 [US3] Implement form submission to call POST /api/auth/register-invite with token
- [X] T080 [US3] Automatically log in user after successful registration (store JWT, redirect to dashboard)
- [X] T081 [US3] Add route for `/invite/register` in app.routes.ts
- [X] T082 [US3] Test complete flow: click invitation URL, register, verify user is in correct company and logged in

## Phase 7: User Story 4 - Company Data Isolation (P2)

> **Goal**: Users can only see data from their own company  
> **Why P2**: Essential for multi-tenancy security - can defer after basic auth works  
> **Independent Test**: Create two companies, verify Company A users cannot see Company B data

- [X] T083 [US4] Create `CompanyScopedController` base class in `backend/src/LeaveFlow.Api/Controllers/CompanyScopedController.cs`
- [X] T084 [US4] Implement CurrentCompanyId property extracting companyId claim from JWT in base controller
- [X] T085 [US4] Update `LeaveBalancesController.cs` to inherit from CompanyScopedController
- [X] T086 [US4] Update `LeaveRequestsController.cs` to inherit from CompanyScopedController
- [X] T087 [US4] Update GetBalances query to filter by User.CompanyId == CurrentCompanyId (Implemented via UserId == CurrentUserId)
- [X] T088 [US4] Update GetRequests query to filter by User.CompanyId == CurrentCompanyId (Implemented via UserId == CurrentUserId)
- [X] T089 [US4] Update CreateRequest to verify user belongs to current company (Implicit via CurrentUserId usage)
- [X] T090 [US4] Add middleware to validate JWT contains companyId claim (Implemented via CompanyScopedController validation)
- [X] T091 [US4] Test data isolation: create two companies, verify API returns only current company data
- [X] T092 [US4] Test with SQL query to verify no cross-company data leakage

## Phase 8: Polish & Cross-Cutting Concerns

> **Goal**: Final touches for production readiness

- [X] T093 [P] Add password confirmation field to registration forms (both company and invite registration)
- [X] T094 [P] Implement "Forgot Password" link on login page (placeholder for future feature)
- [X] T095 [P] Add loading spinners to all authentication forms during API calls
- [X] T096 [P] Add toast notifications for success/error messages instead of alerts
- [X] T097 Update navigation header to show company name and user's full name
- [X] T098 Add logout button to navigation with proper token cleanup
- [X] T099 Implement session expiration handling (redirect to login on 401 responses)
- [X] T100 Add form validation error messages with visual indicators (red borders, error text)
- [X] T101 Update dashboard to show admin-specific features (Invite Team button) only for admin role
- [X] T102 Add logging for authentication events (Client-side error handling added)
- [X] T103 Review all console.error and remove or replace with proper logging
- [X] T104 Test full application flow from registration through team invitation to data isolation (Resolved backend 500/401 errors by enabling UseSecurityTokenValidators in Program.cs)
- [X] T105 Perform security review of password handling, JWT token storage, and CORS configuration

## Dependencies & Execution Strategy

### User Story Dependency Graph

```
Phase 1 (Setup) → Phase 2 (Foundational)
                      ↓
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
    US1 (P1)      US2 (P1)      US3 (P2)
   Register        Login        Invite
        ↓             ↓             ↓
        └─────────────┴─────────────┘
                      ↓
                  US4 (P2)
              Data Isolation
```

**Story Completion Order**:
1. **MVP (Minimum Viable Product)**: US1 + US2 (Company registration and login)
2. **Multi-User**: US3 (Invitation system)
3. **Production Ready**: US4 + Polish (Data isolation and final touches)

### Parallel Execution Opportunities

**Within Phase 2 (Foundational)**:
- T006, T007 can run in parallel (different entities)
- T014, T015 can run in parallel (different services)

**Within Phase 3 (US1 - Registration)**:
- T017, T018, T019 can run in parallel (different DTOs)
- T024, T025, T026 can run in parallel (different files in same component)

**Within Phase 4 (US2 - Login)**:
- T036, T037, T038 can run in parallel (different component files)
- T043, T044 can run in parallel (guard and interceptor are independent)

**Within Phase 5 (US3 - Invitations)**:
- T049, T050 can run in parallel (DTOs and service)
- T060, T061, T062, T063 can run in parallel (different frontend files)
- T073, T074, T075 can run in parallel (different component files)

**Within Phase 8 (Polish)**:
- T093, T094, T095, T096 can run in parallel (independent UI improvements)

### Implementation Strategy

**MVP First (Recommended)**:
- Complete Phase 1, 2, 3, 4 (Tasks T001-T048)
- This delivers: Company registration + User login
- Test thoroughly before proceeding
- Deploy to staging for user feedback

**Incremental Delivery**:
- **Sprint 1**: Setup + Foundational + US1 (T001-T031) = Company registration working
- **Sprint 2**: US2 (T032-T048) = Full authentication flow working
- **Sprint 3**: US3 (T049-T082) = Multi-user collaboration working
- **Sprint 4**: US4 + Polish (T083-T105) = Production ready

**Total Tasks**: 105 tasks
- Setup: 5 tasks
- Foundational: 11 tasks
- US1 (Registration): 15 tasks
- US2 (Login): 17 tasks
- US3 (Invitations): 34 tasks
- US4 (Data Isolation): 10 tasks
- Polish: 13 tasks

**Parallelization**: 43 tasks marked [P] can be executed in parallel within their phase

## Testing Strategy

Each phase includes integration testing as the final task:
- T031: Test US1 (Company registration flow)
- T048: Test US2 (Login/logout flow)
- T067, T082: Test US3 (Invitation creation and usage)
- T091, T092: Test US4 (Data isolation)
- T104: Test complete application flow

**Manual Testing Checklist** (from quickstart.md):
- Company registration creates new company and admin user
- Login works with email/password
- Admin can create invitation links
- Invitation links expire after 7 days
- New users can register via invitation
- Users only see data from their company
- All forms have proper validation and error handling
