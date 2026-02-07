# Quickstart: Task Tracking Module

## Prerequisites

- Ensure Backend is running (`dotnet run` in `SaasFlow.Api`)
- Ensure Frontend is running (`npm start` in `frontend`)

## Testing the Flow

1. **Access Module**: Navigate to `/tasks`.
2. **Create Board**: (If not auto-seeded) Admins can create a board from settings.
3. **Add Task**: 
   - Click "New Task" in "Backlog" or "Ready" column.
   - Enter Objective: "Test Task"
   - Enter DoD: "Verified"
   - Select Size: S
   - Save.
4. **Move Task**: Drag task to "In Progress".
5. **Add Evidence**: 
   - Open Task Details.
   - Click "Add Evidence".
   - Upload a dummy file or link.
6. **Complete Task**: Drag to "Review".
7. **Manager Review**: Switch to Manager account (or self-approve if allowed/admin) -> Drag to "Done".

## Database Seeding

The migration `AddTaskTracking` will seed default columns for the first board automatically.
