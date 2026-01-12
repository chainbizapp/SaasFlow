<!--
SYNC IMPACT REPORT
==================
Version Change: Template -> 1.0.0
Ratification Date: 2026-01-12

Modifications:
- [NEW] Principle I: User-Centric Design (Focus on aesthetics and responsiveness)
- [NEW] Principle II: Modern Technology Stack (Enforced Angular, .NET 10, PostgreSQL)
- [NEW] Principle III: Clean Architecture (Separation of concerns)
- [NEW] Principle IV: Automation & Quality (CI/CD, strict linting)
- [NEW] Principle V: Security & Privacy (Data protection, secure auth)
- [NEW] Governance: Standard amendment and compliance rules.

Templates Checked:
- .specify/templates/plan-template.md: ✅ Verified compatibility
- .specify/templates/spec-template.md: ✅ Verified compatibility
- .specify/templates/tasks-template.md: ✅ Verified compatibility

Follow-up Items:
- None.
-->
# LeaveFlow Constitution
<!-- LeaveFlow Application Governance and Engineering Standards -->

## Core Principles

### I. User-Centric Design
<!-- Aesthetics, Responsiveness, and Usability -->
The user interface must be modern, highly responsive, and visually impressive. Design decisions should prioritize the "Wow" factor, utilizing best practices in modern web design (vibrant colors, smooth animations, intuitive navigation). A poor user experience is considered a critical defect.

### II. Modern Technology Stack
<!-- Angular, .NET 10, PostgreSQL -->
The technology stack is non-negotiable:
- **Frontend**: Angular (Latest Stable). Strive for modularity and component reusability.
- **Backend**: .NET 10. High-performance, strongly-typed APIs.
- **Database**: PostgreSQL (optionally using PostgREST for rapid data access where appropriate).
Legacy patterns (e.g., WebForms, monolithic controllers) are strictly prohibited.

### III. Clean Architecture
<!-- Separation of Concerns, Maintainability -->
The application must follow Clean Architecture principles.
- **Separation**: Core domain logic must be independent of UI, database, and frameworks.
- **Dependency Rule**: Source code dependencies must only point inward (Outer layers depend on inner layers).
- **Modularity**: Code should be organized into cohesive feature modules or strict layers.

### IV. Automation & Quality
<!-- CI/CD, Testing, Linting -->
Quality is not an afterthought.
- **Zero Warnings**: The main branch must be free of build warnings and linting errors.
- **Automated Testing**: Critical business logic requires unit tests. New features should include integration tests where feasible.
- **Formatting**: Code must optionally adhere to standard formatting rules (Prettier/dotnet format) to minimize review friction.

### V. Security & Privacy
<!-- Data Protection, Authorization -->
As a leave management system, data privacy is paramount.
- **Least Privilege**: Users must only access data explicitly permitted by their role.
- **Secure Storage**: Sensitive data (PII, credentials) must be encrypted or hashed.
- **Validation**: All inputs must be validated at the API boundary. Never trust the client.

## Technology Standards
<!-- Specific constraints and tools -->

- **Frameworks**: Angular (Frontend), .NET 10 (Backend).
- **Data Persistence**: PostgreSQL.
- **API Communication**: RESTful APIs (JSON).
- **State Management**: Signals or RxJS (Frontend).

## Development Workflow
<!-- Review, Branching, Versioning -->

- **Branching**: Use feature branches. PRs are required for merging to main.
- **Commits**: Clear, descriptive commit messages.
- **Reviews**: Code must be reviewed for adherence to this constitution before merging.

## Governance
<!-- Constitution Management -->

This Constitution serves as the primary source of engineering truth for LeaveFlow.
- **Amendments**: Changes to this document require a Pull Request with a clear rationale and must be ratified by the project owner.
- **Compliance**: All architecture designs and implementation plans must explicitly state their adherence to these principles ("Constitution Check").
- **Versioning**: Semantic Versioning (MAJOR.MINOR.PATCH) applies to this document.

**Version**: 1.0.0 | **Ratified**: 2026-01-12 | **Last Amended**: 2026-01-12
