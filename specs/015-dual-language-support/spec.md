# Feature Specification: Dual Language Support

**Feature Branch**: `015-dual-language-support`
**Created**: 2026-01-31
**Status**: Draft
**Input**: User description: "Add two language support. User can choose display language. Use a central service/table for conversion. Question: Is this performant? Is there a better way?"

## Architecture Decision: Performance Optimization

**User Question**: "Will calling a central service for every page/element affect performance?"
**Answer**: Yes, making network calls for every UI element or page load using a dynamic database lookup can be slow and resource-intensive.

**Selected Approach**: **Client-Side Static Internationalization (i18n)**
To ensure maximum performance, we will implement the industry-standard "Load & Cache" approach:
1.  **Translation Files**: Store translations in static JSON files (e.g., `en.json`, `th.json`) hosted on the client.
2.  **Lazy Loading**: These files are loaded *once* when the application starts or when the language is changed.
3.  **Client-Side Binding**: The conversion happens instantly in the browser memory using pipes/directives, requiring no network round-trips for navigating between pages.

## Clarifications

### Session 2026-01-31

- Q: Should the system also format dates and numbers according to the selected locale (e.g., Thai Buddhist Year)? → A: **Full Localization** (Option B). Dates and number formats MUST adapt to the selected locale (e.g., displaying Buddhist Years '2569' for Thai) to ensure a fully localized experience.
- Q: How should the language toggle be presented in the navigation bar? → A: **Flags Only** (Option B). The UI will use graphical flag icons (e.g., 🇬🇧 / 🇹🇭) to switch languages.
- Q: In Development mode, should we make missing translations obvious (e.g., wrap in `[ ]`) or keep it seamless? → A: **Seamless Fallback** (Option A). The system will strictly show the English fallback text without any debug markers, prioritizing a clean UI even during development.

## User Scenarios & Testing

### User Story 1 - Switch Language (Priority: P1)

Users can easily switch between English and Thai from the global navigation bar.

**Why this priority**: Core functionality to enable the multi-language feature.
**Independent Test**: Can be tested by clicking the language toggle and observing text changes without navigating.

**Acceptance Scenarios**:

1.  **Given** the user is viewing the dashboard in English, **When** they click the "TH" language toggle, **Then** the interface text immediately updates to Thai and the preference is saved.
2.  **Given** a user has selected Thai, **When** they refresh the browser, **Then** the application loads in Thai automatically (persistence).

### User Story 2 - UI Localization (Priority: P1)

Static labels, headers, buttons, and messages throughout the application are displayed in the selected language.

**Why this priority**: Ensures usability for non-English speakers.
**Independent Test**: Verify key pages (Sales, HR, Dashboard) show correct translations.

**Acceptance Scenarios**:

1.  **Given** the "Task Detail" modal is open, **When** the language is Thai, **Then** labels like "Objective" and "Status" are displayed in their Thai equivalents.
2.  **Given** a form validation error occurs, **When** the language is Thai, **Then** the error message is displayed in Thai.

### Edge Cases

- **Missing Translation**: If a specific text key is missing in the requested language (e.g., Thai), the system MUST fallback to the English string seamlessly (no error codes or visual markers) to ensuring no blank text exists.
- **Network Failure**: If the translation file fails to load (network error), the system MUST fallback to the default baked-in strings (English).
- **Corrupt Preference**: If LocalStorage data is corrupt, the system MUST default to English without crashing.

## Requirements

### Functional Requirements

- **FR-001**: System MUST support two languages: English (default) and Thai.
- **FR-002**: System MUST provide a visible **Flag Icon** toggle mechanism in the top navigation bar (Flags Only, no text).
- **FR-003**: System MUST persist the user's language preference in LocalStorage so it remains selected on return visits.
- **FR-004**: System MUST load translation data from static assets (`.json` files) to minimize server load.
- **FR-005**: System MUST default to English if no preference is saved.
- **FR-006**: The Translation mechanism MUST support nested JSON keys for organized structure (e.g., `HOME.TITLE`, `TASKS.STATUS.OPEN`).
- **FR-007**: System MUST dynamically format dates and numbers according to the active locale (e.g., Thai Buddhist Years, Currency symbols) using Angular pipes.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Language switch applies to the visible page in under **200ms** (perceived instant).
- **SC-002**: Page load time increases by no more than **50KB** (size of the translation file) on the first visit only.
- **SC-003**: 100% of defined static UI labels are translatable via the JSON files.
