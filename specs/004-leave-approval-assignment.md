# 004-leave-approval-assignment

## 1. Feature Overview
Allow Company Admins to manage the Leave Approval workflow by assigning specific approvers to employees. By default, the Company Admin is the approver for all staff.

## 2. User Stories
- **As a Company Admin**, I want to assign a specific person (e.g., Manager) to approve leave requests for a specific employee.
- **As a Company Admin**, I want newly invited users to automatically have a default approver assigned (ME or another Admin).
- **As a System**, I ensure that the assigned approver belongs to the same company.

## 3. Data Model Changes

### User Entity
- Add `ApproverId` (int?): Foreign Key to `User`. nullable to allow top-level admins to have no approver (or self-approval logic).
- Add Navigation Reference `Approver`: `User`.

## 4. API Changes

### Users
- `PUT /api/users/{id}/approver`: Endpoint to update the approver.
    - Payload: `{ approverId: int }`
    - Permission: Admin only.
    - Validation: `approverId` must be in the same company.

### Auth/Invitation
- Update registration/invitation process to set default `ApproverId`.
    - **Register Company**: The first Admin has `ApproverId = null` (or self).
    - **Invite User**: The new user gets `ApproverId` set to the Company Admin (or the inviter if Admin).

## 5. UI Changes

### Team Management Page (Admin)
- Add "Approver" column to the Members table.
- Add functionality to change the Approver.
    - Could be a dropdown in the row or a specific "Edit" modal.
    - Dropdown should list all potential approvers (Users in company with maybe specific roles, or just any user). *Simplicity: List all users in company.*

## 6. Security & Validation
- Ensure Approver is in the same Company.
- Only Admins can assign approvers.
