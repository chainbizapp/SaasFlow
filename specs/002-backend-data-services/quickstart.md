# Quickstart: Backend Data Services

> **Pre-requisites**: Docker, .NET 10 SDK

## 1. Start Database

Run PostgreSQL in Docker:
```bash
docker run --name saasflow-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_USER=admin \
  -e POSTGRES_DB=saasflow \
  -p 5432:5432 \
  -d postgres:17-alpine
```

## 2. Configure Application

Ensure `backend/src/SaasFlow.Api/appsettings.Development.json` has:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=saasflow;Username=admin;Password=password"
  },
  "Jwt": {
    "Key": "dev-key-very-secret-and-safe-for-local-dev-only-123",
    "Issuer": "SaasFlowApi",
    "Audience": "SaasFlowClient"
  }
}
```

## 3. Run Migrations

From `backend/` directory:
```bash
dotnet tool install --global dotnet-ef
dotnet ef database update --project src/SaasFlow.Infrastructure --startup-project src/SaasFlow.Api
```

## 4. Start API

```bash
dotnet watch run --project src/SaasFlow.Api
```

Access Swagger at: `http://localhost:5000/swagger`
