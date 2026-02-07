# 005-leave-approval-workflow

## 1. Feature Overview
Allow assigned approvers to view pending leave requests from their assignees and Approve or Reject them.

## 2. User Stories
- **As an Approver**, I want to see a list of pending leave requests from users who have me assigned as their approver.
- **As an Approver**, I want to Approve a request. This should deduct the days from the user's leave balance.
- **As an Approver**, I want to Reject a request. This should NOT deduct days (or refund if we did deduct, but currently we don't deduct on creation).

## 3. Data Model Changes
No schema changes. Using existing `LeaveRequest` and `LeaveBalance` entities.

## 4. API Changes

### LeaveRequests
- `GET /api/leave-requests/approval-queue`: Get pending requests for current user (as approver).
    - Logic: `Select * from LeaveRequests where User.ApproverId == CurrentUserId AND Status == 'Pending'`
    - Response: List of `LeaveRequestDto` enriched with User details (Name).

- `POST /api/leave-requests/{id}/approve`:
    - Logic:
        1. Verify current user is the approver for the request's user.
        2. Calculate days (business days? for now simple days).
        3. Check if user has enough balance.
        4. Update `LeaveRequest.Status` to 'Approved'.
        5. Update `LeaveBalance.UsedDays` += days.

- `POST /api/leave-requests/{id}/reject`:
    - Logic:
        1. Verify current user is the approver.
        2. Update `LeaveRequest.Status` to 'Rejected'.

## 5. UI Changes

### Dashboard
- Add "Approvals" section/tab (visible if user has pending approvals or is an approver).
- Display list of requests: Applicant Name, Date, Type, Reason.
- Actions: Approve / Reject buttons.
