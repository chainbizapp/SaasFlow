# Research: User Authentication & Multi-Tenant Company System

**Feature**: 003-user-auth-company  
**Date**: 2026-01-12  
**Purpose**: Technical research to resolve implementation unknowns and establish best practices

## 1. Password Hashing with BCrypt

### Decision
Use **BCrypt.Net-Next** library with work factor of 12 for password hashing.

### Rationale
- Industry standard for password hashing (OWASP recommended)
- Built-in salt generation (unique per password)
- Configurable work factor allows future-proofing against hardware improvements
- Work factor 12 provides strong security while maintaining reasonable performance (~250ms per hash)
- Compatible with .NET 10 and well-maintained

### Implementation Details
```csharp
// Password hashing
string hashedPassword = BCrypt.Net.BCrypt.HashPassword(plainPassword, workFactor: 12);

// Password verification
bool isValid = BCrypt.Net.BCrypt.Verify(plainPassword, hashedPassword);
```

### Alternatives Considered
- **PBKDF2**: More flexible but requires manual salt management
- **Argon2**: Newer and technically superior but less mature .NET libraries
- **Custom implementation**: Rejected due to security risks

---

## 2. JWT Token Structure and Claims

### Decision
Use **Microsoft.AspNetCore.Authentication.JwtBearer** with custom claims for user and company context.

### Token Structure
```json
{
  "sub": "user-id-123",           // Subject: User ID
  "email": "user@company.com",     // User email
  "companyId": "company-id-456",   // Company context for data isolation
  "role": "admin",                 // User role (admin or employee)
  "iat": 1673892000,               // Issued at
  "exp": 1673920800,               // Expires (8 hours from issue)
  "iss": "LeaveFlowApi",           // Issuer
  "aud": "LeaveFlowClient"         // Audience
}
```

### Rationale
- **CompanyId in token**: Enables efficient data filtering without extra DB lookups
- **8-hour expiration**: Balances security (limits token lifetime) with UX (reduces re-auth frequency)
- **Role claim**: Supports future authorization policies (admin vs employee permissions)
- Standard JWT claims (sub, iat, exp) for compatibility with JWT validation libraries

### Security Considerations
- Token secret stored in appsettings (move to Azure Key Vault in production)
- HTTPS required for token transmission
- No sensitive data in token (PII kept minimal)
- Refresh tokens NOT implemented in MVP (future enhancement)

### Alternatives Considered
- **Session-based auth**: Rejected due to scalability concerns and statelessness requirement
- **Refresh tokens**: Deferred to post-MVP due to added complexity
- **OAuth2/OpenID Connect**: Overkill for initial release, considered for enterprise features

---

## 3. Invitation Link Security Patterns

### Decision
Use **GUID-based tokens** with database-backed expiration tracking.

### Pattern
1. Admin creates invitation → Generate cryptographically secure GUID
2. Store invitation record with: token, companyId, createdAt, expiresAt (7 days)
3. Share link: `https://app.leaveflow.com/invite/register?token={guid}`
4. New user clicks link → Validate token exists and hasn't expired
5. After successful registration → Mark invitation as used (optional: delete or soft-delete)

### Rationale
- **GUID security**: 122 bits of randomness makes guessing infeasible
- **Database tracking**: Enables expiration enforcement and audit trail
- **One-time use**: Prevents token reuse after registration (security best practice)
- **Expiration**: 7-day limit reduces window for compromised links

### Implementation Details
```csharp
// Generate token
string token = Guid.NewGuid().ToString();

// Validate
var invitation = await db.Invitations
    .Where(i => i.Token == token 
           && i.ExpiresAt > DateTime.UtcNow 
           && !i.IsUsed)
    .FirstOrDefaultAsync();

if (invitation == null) 
    return BadRequest("Invalid or expired invitation");
```

### Alternatives Considered
- **JWT-based invitations**: Stateless but can't be revoked, increasing security risk
- **Signed URLs**: More complex, no significant benefit over GUID + DB validation
- **Email-based magic links**: Deferred to future phase (current approach allows link sharing)

---

## 4. Multi-Tenancy Data Isolation Strategies

### Decision
Implement **Company-scoped queries** with automatic filtering via custom base controller.

### Pattern
```csharp
// Base controller extracts company context
public class CompanyScopedController : ControllerBase
{
    protected int CurrentCompanyId => 
        int.Parse(User.FindFirst("companyId")?.Value ?? "0");
}

// All queries automatically filtered
var requests = await db.LeaveRequests
    .Where(r => r.User.CompanyId == CurrentCompanyId)
    .ToListAsync();
```

### Rationale
- **Fail-safe**: Missing company context returns no data (secure default)
- **Performance**: Company filter pushed to database (indexed)
- **Simplicity**: Single source of truth (JWT token) for company context
- **Maintainability**: Centralized in base controller, hard to forget

### Database Indexing
- Add index on `Users.CompanyId`
- Add index on `Invitations.CompanyId`
- Existing foreign keys provide implicit indexes for `LeaveRequests.UserId`

### Alternatives Considered
- **Database-level row security**: Overly complex for current scale
- **Separate databases per company**: Extreme isolation but high operational overhead
- **Query filters in DbContext**: EF Core global filters considered but explicit filtering more transparent

---

## 5. Angular Route Guards and JWT Interceptors

### Decision
Implement **AuthGuard** for route protection and **JwtInterceptor** for automatic token attachment.

### AuthGuard Pattern
```typescript
canActivate(): boolean {
  if (this.authService.isAuthenticated()) {
    return true;
  }
  this.router.navigate(['/login']);
  return false;
}
```

### JWT Interceptor Pattern
```typescript
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  const token = this.authService.getToken();
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next.handle(req);
}
```

### Rationale
- **Guards**: Declarative protection in route config, centralized auth logic
- **Interceptor**: DRY principle - token attachment in one place, not per HTTP call
- **LocalStorage**: Token stored in browser localStorage for persistence across tabs
- **Logout on 401**: Interceptor catches unauthorized responses, auto-redirects to login

### Security Considerations
- **XSS vulnerability**: LocalStorage accessible to scripts, mitigated by Content Security Policy
- **Token expiration**: Frontend checks expiration before requests, handles 401 gracefully
- Alternative (future): HttpOnly cookies for enhanced XSS protection

### Alternatives Considered
- **SessionStorage**: Loses auth on tab close, poor UX
- **In-memory storage**: Loses auth on refresh, requires persistent login
- **Cookies**: More secure against XSS but requires CORS setup and CSRF protection

---

## Summary of Key Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Password Hashing | BCrypt.Net-Next (work factor 12) | Industry standard, built-in salting, future-proof |
| JWT Structure | Custom claims (userId, companyId, role) | Efficient data isolation, role-based auth |
| Token Lifetime | 8 hours | Balance security and UX |
| Invitation Links | GUID tokens + DB tracking | Secure, auditable, supports expiration |
| Invitation Expiration | 7 days | Standard practice, security vs convenience |
| Data Isolation | Company-scoped queries | Fail-safe, performant, maintainable |
| Frontend Auth | Guards + HttpInterceptor | Declarative, DRY, centralized auth logic |
| Token Storage | LocalStorage | Cross-tab persistence, acceptable XSS risk with CSP |

All decisions align with LeaveFlow Constitution principles (modern stack, clean architecture, security-first).
