# Quickstart Guide: Project Management Module

**Feature**: 017-project-management
**Date**: 2026-02-06

This guide helps you get the Project Management module running locally and test its functionality.

---

## Prerequisites

- .NET 10 SDK installed
- PostgreSQL 17 running (via Docker)
- Node.js 18+ and npm
- Git (on branch `017-project-management`)

---

## Setup

### 1. Start PostgreSQL Database

```bash
cd backend
docker compose up -d
```

**Verify**:
```bash
docker ps | grep postgres
# Should show: postgres:17 on port 5433→5432
```

### 2. Run Database Migration

```bash
cd backend/src/SaasFlow.Infrastructure

# Add new migration
dotnet ef migrations add AddProjectManagement --startup-project ../SaasFlow.Api

# Apply migration to database
dotnet ef database update --startup-project ../SaasFlow.Api
```

**Verify**:
```bash
# Connect to PostgreSQL
docker exec -it saasflow-db psql -U postgres -d saasflow

# Check tables
\dt

# Should see:
# Projects
# ProjectTasks
```

### 3. Start Backend API

```bash
cd backend/src/SaasFlow.Api
dotnet run

# API starts on: http://localhost:5229
# Swagger UI: http://localhost:5229/swagger
```

### 4. Start Frontend (optional)

```bash
cd frontend
npm install
npm start

# Frontend runs on: http://localhost:4200
```

---

## API Examples

### Prerequisites for API Calls

1. **Get JWT Token** (authenticate):
```bash
curl -X POST http://localhost:5229/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "companyId": 1
  }
}
```

2. **Set token as environment variable**:
```bash
export TOKEN="<your_jwt_token>"
export API_URL="http://localhost:5229/api"
```

---

### Example Workflow

#### Step 1: Create a Project

```bash
curl -X POST $API_URL/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Website Redesign 2026",
    "description": "Overhaul company website with modern UI/UX",
    "ownerId": 1,
    "startDate": "2026-02-10",
    "endDate": "2026-06-30",
    "status": "Draft"
  }'
```

**Expected Response** (201 Created):
```json
{
  "id": 1,
  "companyId": 1,
  "name": "Website Redesign 2026",
  "description": "Overhaul company website with modern UI/UX",
  "ownerId": 1,
  "ownerName": "Admin User",
  "startDate": "2026-02-10",
  "endDate": "2026-06-30",
  "duration": 141,
  "status": "Draft",
  "overallProgress": 0,
  "taskCount": 0,
  "createdAt": "2026-02-06T10:00:00Z",
  "updatedAt": "2026-02-06T10:00:00Z"
}
```

#### Step 2: Add Top-Level Tasks

```bash
# Task 1: Design Phase
curl -X POST $API_URL/projects/1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Design Phase",
    "description": "Create mockups and design system",
    "responsibleUserId": 1,
    "startDate": "2026-02-10",
    "endDate": "2026-03-15",
    "status": "NotStarted",
    "progress": 0
  }'

# Task 2: Development Phase
curl -X POST $API_URL/projects/1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Development Phase",
    "description": "Frontend and backend implementation",
    "responsibleUserId": 1,
    "startDate": "2026-03-16",
    "endDate": "2026-05-31",
    "status": "NotStarted",
    "progress": 0
  }'
```

#### Step 3: Add Child Tasks (Subtasks)

```bash
# Subtask under "Design Phase" (assuming task ID = 1)
curl -X POST $API_URL/projects/1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "parentTaskId": 1,
    "name": "Create homepage mockup",
    "description": "Design homepage in Figma",
    "responsibleUserId": 2,
    "startDate": "2026-02-10",
    "endDate": "2026-02-17",
    "status": "NotStarted",
    "progress": 0
  }'

# Another subtask under "Design Phase"
curl -X POST $API_URL/projects/1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "parentTaskId": 1,
    "name": "Create design system",
    "description": "Colors, typography, components",
    "responsibleUserId": 2,
    "startDate": "2026-02-18",
    "endDate": "2026-03-10",
    "status": "NotStarted",
    "progress": 0
  }'
```

#### Step 4: Get Hierarchical Task Tree

```bash
curl -X GET $API_URL/projects/1/tasks/tree \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response**:
```json
[
  {
    "id": 1,
    "projectId": 1,
    "parentTaskId": null,
    "path": "/1/",
    "level": 0,
    "name": "Design Phase",
    "startDate": "2026-02-10",
    "endDate": "2026-03-15",
    "duration": 34,
    "responsibleUserId": 1,
    "responsibleUserName": "Admin User",
    "status": "NotStarted",
    "progress": 0,
    "hasChildren": true,
    "childCount": 2,
    "children": [
      {
        "id": 3,
        "parentTaskId": 1,
        "path": "/1/3/",
        "level": 1,
        "name": "Create homepage mockup",
        "progress": 0,
        "children": []
      },
      {
        "id": 4,
        "parentTaskId": 1,
        "path": "/1/4/",
        "level": 1,
        "name": "Create design system",
        "progress": 0,
        "children": []
      }
    ]
  },
  {
    "id": 2,
    "projectId": 1,
    "parentTaskId": null,
    "path": "/2/",
    "level": 0,
    "name": "Development Phase",
    "progress": 0,
    "children": []
  }
]
```

#### Step 5: Update Task Progress

```bash
# Update progress on leaf task (homepage mockup, ID = 3)
curl -X PATCH $API_URL/tasks/3/progress \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "progress": 75
  }'
```

**Expected Response**:
```json
{
  "id": 3,
  "name": "Create homepage mockup",
  "progress": 75,
  "status": "InProgress",
  ...
}
```

#### Step 6: Verify Automatic Progress Rollup

```bash
# Get parent task (Design Phase, ID = 1)
curl -X GET $API_URL/tasks/1 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: Parent progress should be ~37% (average of 75% and 0%)

```bash
# Get project overall progress
curl -X GET $API_URL/projects/1 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: Overall progress should be ~18% (average of ~37% and 0%)

#### Step 7: Update Task Status to Completed

```bash
curl -X PUT $API_URL/tasks/3 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Completed"
  }'
```

**Expected**: Progress automatically set to 100%

---

## Frontend Development

### 1. Navigate to Projects

```
http://localhost:4200/projects
```

- Should see project list
- Click "Create Project" to add new project
- Click project name to view details

### 2. Project Detail View

```
http://localhost:4200/projects/1
```

- Should see hierarchical task tree
- Expand/collapse parent tasks
- Inline edit status and progress

### 3. Test Tree Interactions

**Expand/Collapse**:
- Click expand icon (▶) to show children
- Click collapse icon (▼) to hide children
- Verify state persists during editing

**Inline Editing**:
- Click status cell → dropdown appears
- Click progress cell → input field appears
- Press Enter to save, Escape to cancel
- Verify optimistic updates (instant feedback)

**Virtual Scrolling** (if 100+ tasks):
- Scroll through task list
- Verify smooth 60fps scrolling
- Only ~20-30 nodes rendered in DOM

---

## Testing

### Backend Unit Tests

```bash
cd backend
dotnet test SaasFlow.sln
```

**Test Coverage**:
- ProjectManagementService (progress calculation)
- Progress rollup logic
- Hierarchy validation (circular references, max depth)
- Date range validation

### Frontend Component Tests

```bash
cd frontend
npm test
```

**Test Coverage**:
- TaskTreeComponent (expand/collapse, virtual scroll)
- TaskDetailPanel (inline editing, validation)
- ProjectService (API integration)

---

## Common Issues

### Issue: Migration Fails

**Symptom**: `dotnet ef database update` fails with foreign key error

**Solution**:
```bash
# Drop database and recreate
docker exec -it saasflow-db psql -U postgres -c "DROP DATABASE saasflow"
docker exec -it saasflow-db psql -U postgres -c "CREATE DATABASE saasflow"

# Re-run migrations
dotnet ef database update --startup-project backend/src/SaasFlow.Api
```

### Issue: JWT Token Expired

**Symptom**: API returns 401 Unauthorized

**Solution**:
```bash
# Re-authenticate to get new token
curl -X POST $API_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "Admin123!"}'

# Update TOKEN variable
export TOKEN="<new_token>"
```

### Issue: Cannot Delete Task with Children

**Symptom**: API returns 400 "Cannot delete task with children"

**Solution**:
```bash
# Delete children first (bottom-up)
curl -X DELETE $API_URL/tasks/<child_id> \
  -H "Authorization: Bearer $TOKEN"

# Then delete parent
curl -X DELETE $API_URL/tasks/<parent_id> \
  -H "Authorization: Bearer $TOKEN"
```

### Issue: Progress Not Updating Automatically

**Symptom**: Parent task progress doesn't match average of children

**Solution**:
```bash
# Check if background validation job is running (if implemented)
# Or manually trigger recalculation:
curl -X PATCH $API_URL/tasks/<child_id>/progress \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"progress": <same_value>}'
```

---

## Next Steps

1. **Explore Swagger UI**: http://localhost:5229/swagger
   - Try all endpoints interactively
   - View request/response schemas

2. **Review Generated Code**:
   - Backend: `backend/src/SaasFlow.Api/Controllers/ProjectsController.cs`
   - Frontend: `frontend/src/app/features/projects/`

3. **Read Design Docs**:
   - Data model: `specs/017-project-management/data-model.md`
   - API contracts: `specs/017-project-management/contracts/`
   - Research findings: `specs/017-project-management/research.md`

4. **Run Integration Tests** (when available):
   ```bash
   cd backend/tests/SaasFlow.IntegrationTests
   dotnet test
   ```

---

## API Reference

**Full OpenAPI specifications**:
- Projects API: `specs/017-project-management/contracts/projects-api.yaml`
- Project Tasks API: `specs/017-project-management/contracts/project-tasks-api.yaml`

**Import into Postman**:
```bash
# Import OpenAPI spec
File → Import → Upload files →
  specs/017-project-management/contracts/projects-api.yaml
```

---

## Support

For questions or issues:
1. Check `CLAUDE.md` for project conventions
2. Review `specs/017-project-management/plan.md` for architecture decisions
3. Consult `specs/017-project-management/research.md` for technical details
4. Open GitHub issue: https://github.com/yourusername/SaasFlow/issues

---

**Last Updated**: 2026-02-06
