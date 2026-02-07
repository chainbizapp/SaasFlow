# Research: UI Core Structure & Architecture

## Unknowns & Decisions

### 1. Multi-App Architecture Strategy
**Context**: User requested support for "Multi App" in the future.
**Decision**: Use **Angular Workspace (Native)** configuration.
**Rationale**: Angular CLI natively supports multiple projects (`apps` and `libs`) in a single workspace. This allows us to share the `core` and `shared` libraries across future apps without the overhead of Nx (unless explicitly requested later).
**Implementation**:
- `projects/leave-flow` (Main App)
- Future: `projects/admin-portal`
- Shared code moves to `projects/ui-lib` or similar later.
*For now, we will structure the main app folders to easily extract into libraries later.*

### 2. JWT & HttpOnly Cookie Implementation
**Context**: User requested JWT with HttpOnly cookies and refresh tokens.
**Decision**: Implement an **HttpInterceptor** in Angular.
**Rationale**: 
- **Storage**: Tokens stay in `HttpOnly` cookies (browser handled). Frontend *cannot* read them.
- **CSRF**: Must implement Anti-Forgery tokens (X-XSRF-TOKEN) since we use cookies.
- **Refresh Flow**: Interceptor catches `401 Unauthorized` -> Calls `/refresh-token` endpoint -> Retries original request.
- **Mocking**: For this phase, we will mock the *interceptor* behavior (assuming presence of cookie) or store a dummy flag in memory to simulate "Logged In" state.

### 3. Multi-Tenancy (Company Isolation)
**Context**: Each company user cannot access other data.
**Decision**: **Row-Level Security (RLS)** Design Pattern on Backend (Conceptual for UI).
**UI Implication**:
- The UI doesn't need to "filter" data safely; the API must return *only* the user's data.
- **Tenant ID**: Should be extracted from the User's JWT Token (Claims), NOT passed as a query parameter (Security risk).
- **Mock Data**: Mock services will filter data based on a defined `currentCompanyId` in the mock state.

### 4. Tailwind Configuration
**Context**: Vanilla Tailwind, minimal libraries.
**Decision**: Use `@tailwindcss/typography` and `@tailwindcss/forms` plugins only if needed, otherwise stick to core.
**Rationale**: Keeps bundle size small. Custom components (Cards, Sidebar) will be built using utility classes directly.

## Best Practices Adopted

- **Strict Typing**: All Mock Data interfaces will be strictly typed.
- **Lazy Loading**: All features (Dashboard, Requests) will be lazy-loaded routes to prepare for scale.
- **Standalone Components**: Use Angular 17+ Standalone Components (no NgModules) for modern, lighter architecture.
