# Research: Backend Serilog Integration

## Decisions

### Initialization Strategy
- **Decision**: Initialize Serilog in `Program.cs` *before* `WebApplication.CreateBuilder` runs.
- **Rationale**: This ensures that even fatal exceptions during the application startup/builder phase are logged to the file/console.
- **Pattern**:
  ```csharp
  Log.Logger = new LoggerConfiguration()
      .WriteTo.Console()
      .CreateBootstrapLogger();
  try {
      var builder = WebApplication.CreateBuilder(args);
      builder.Host.UseSerilog(...);
      ...
  } catch (Exception ex) {
      Log.Fatal(ex, "Application terminated unexpectedly");
  } finally {
      Log.CloseAndFlush();
  }
  ```

### Configuration Source
- **Decision**: Read configuration primarily from `appsettings.json` via `ReadFrom.Configuration(context.Configuration)`.
- **Rationale**: Allows changing log levels (e.g., turning on Debug logging) without recompiling. Essential for production troubleshooting.

### Request Logging
- **Decision**: Use `app.UseSerilogRequestLogging()`.
- **Rationale**: Replaces the chatty default ASP.NET Core request logging (multiple events per request) with a single "Request finished" event that includes status code, timing, and path. Much cleaner for analysis.

## Alternatives Considered

### NLog / log4net
- **Rejected**: Serilog is the de-facto standard for structured logging in modern .NET Core applications and integrates most seamlessly with the `Microsoft.Extensions.Logging` abstraction.

### Database Sink
- **Rejected**: Writing logs to the database (PostgreSQL) was considered but rejected for this iteration to avoid adding load to the transactional DB and creating circular dependencies if DB fails. Files/Console are safer for infrastructure logs.

## Best Practices Checklist
- [x] Use `LogContext.PushProperty` for scoped context if needed.
- [x] Exclude unrelated log events (like health checks if we add them later) from RequestLogging to reduce noise.
- [x] Ensure `logs/` directory is excluded from git (`.gitignore`).
