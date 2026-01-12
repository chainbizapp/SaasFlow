# Feature Specification: Change Password

**Feature ID**: 007-change-password
**Title**: User Change Password Functionality
**Priority**: P1
**Status**: Draft

## 1. User Story

**As a** logged-in user (Admin or Employee),
**I want to** change my password via the settings menu,
**So that** I can secure my account or update my credentials.

## 2. Acceptance Criteria

### Scenario 1: Successful Password Change
- **Given** I am logged into the application.
- **When** I click "Settings" (or "Change Password") in the sidebar user menu.
- **And** I enter my current password and a new valid password.
- **Then** the system updates my password.
- **And** I receive a success notification.

### Scenario 2: Incorrect Current Password
- **Given** I am changing my password.
- **When** I enter an incorrect current password.
- **Then** the system rejects the change.
- **And** I see an error message "Current password is incorrect".

### Scenario 3: Validation Errors
- **Given** I am changing my password.
- **When** I enter a new password that is too short (e.g., < 6 chars) or doesn't match the confirmation.
- **Then** the button is disabled or an error is shown.

## 3. Functional Requirements

1.  **Backend**:
    - Endpoint: `POST /api/auth/change-password`.
    - Payload: `currentPassword`, `newPassword`.
    - Logic: Verify `currentPassword` hash matches DB. Hash `newPassword` and save.
2.  **Frontend**:
    - **Sidebar**: Add "Change Password" item to the user profile dropdown (popup menu).
    - **UI**: Display a modal dialog for password entry.
    - **Feedback**: Show loading state and success/error toasts.

## 4. Technical Constraints

- Must use existing `PasswordHasher`.
- Must be secure (HTTPS/Auth Guard).
