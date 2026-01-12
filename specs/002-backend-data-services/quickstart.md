# Quickstart: Backend Data Services

> **Pre-requisites**: Docker, .NET 10 SDK

## 1. Start Database

Run PostgreSQL in Docker:
```bash
docker run --name leaveflow-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_USER=admin \
  -e POSTGRES_DB=leaveflow \
  -p 5432:5432 \
  -d postgres:17-alpine
```

## 2. Configure Application

Ensure `backend/src/LeaveFlow.Api/appsettings.Development.json` has:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=leaveflow;Username=admin;Password=password"
  },
  "Jwt": {
    "Key": "dev-key-very-secret-and-safe-for-local-dev-only-123",
    "Issuer": "LeaveFlowApi",
    "Audience": "LeaveFlowClient"
  }
}
```

## 3. Run Migrations

From `backend/` directory:
```bash
dotnet tool install --global dotnet-ef
dotnet ef database update --project src/LeaveFlow.Infrastructure --startup-project src/LeaveFlow.Api
```

## 4. Start API

```bash
dotnet watch run --project src/LeaveFlow.Api
```

Access Swagger at: `http://localhost:5000/swagger`
