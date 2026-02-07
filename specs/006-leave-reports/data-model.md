# Data Model: Leave Reports

**Feature**: 006-leave-reports

## New Entities
*None. Uses existing `LeaveRequest`, `User`, `LeaveType`.*

## Logical Entities (Report Structure)

### LeaveSummaryReportRow
A flattened view of a leave request for the report.

| Field | Type | Source | Description |
|-------|------|--------|-------------|
| EmployeeName | string | User.FullName | Full name of the requester |
| LeaveType | string | LeaveType.Name | Type of leave (Vacation, Sick, etc.) |
| StartDate | Date | LeaveRequest.StartDate | Start date of leave |
| EndDate | Date | LeaveRequest.EndDate | End date of leave |
| Days | number | Calculation | Duration in days |
| Status | string | LeaveRequest.Status | Current status |
