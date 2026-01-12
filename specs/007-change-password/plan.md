# Implementation Plan: Change Password

## 1. Backend Implementation

1.1. **DTOs**
   - Create `ChangePasswordRequest` DTO -> `CurrentPassword`, `NewPassword`.

1.2. **Service Layer**
   - Add `ChangePasswordAsync(int userId, string currentPassword, string newPassword)` to `IAuthService`.
   - Implement logic in `AuthService`:
     - Fetch user by ID.
     - Verify `currentPassword` using `PasswordHasher`.
     - Hash `newPassword`.
     - Update user and save.

1.3. **Controller Layer**
   - Add `POST /api/auth/change-password` to `AuthController`.
   - `[Authorize]` attribute required.
   - Get UserId from claims.
   - Call service.

## 2. Frontend Implementation

2.1. **Service**
   - Add `changePassword(currentPassword, newPassword)` to `AuthService`.

2.2. **Component (Modal)**
   - Create `ChangePasswordModalComponent`.
   - Form: `currentPassword`, `newPassword`, `confirmPassword`.
   - Validation: Required, MinLength, Match.

2.3. **Sidebar Integration**
   - In `SidebarComponent` (bottom profile section with popup).
   - Add "Change Password" button to the menu.
   - Open the modal on click.

## 3. Testing
   - Test manually with Admin and Employee accounts.
   - Verify incorrect password handling.
