# Feature Specification: UI Core Structure & Dashboard

**Feature Branch**: `001-ui-core-structure`
**Created**: 2026-01-12
**Status**: Draft
**Input**: User description: "Build web application follow the design. The data is mock . DOn't includes management feature now . focus on ui/ux and core stricture for each page follow the design"

## Clarifications
### Session 2026-01-12
- Q: Chart Implementation? → A: Use CSS-only approximations (no heavy chart libraries).
- Q: Styling Framework? → A: Tailwind CSS.
- Q: Mobile Navigation? → A: Hamburger Menu (Sidebar becomes drawer).
- Q: Date Pickers? → A: Native browser pickers (`<input type="date">`).
- Q: User Profile Action? → A: Popover Menu (Logout, Settings).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dashboard Overview (Priority: P1)

As a user, I want to see a comprehensive dashboard with my leave balances and statistics so that I can quickly understand my current leave status.

**Why this priority**: This is the main landing page and provides the most immediate value to the user.

**Independent Test**: Can be tested by loading the application root and verifying the dashboard elements appear with mock data.

**Acceptance Scenarios**:

1. **Given** the application is loaded, **When** I land on the dashboard, **Then** I see three balance cards: Sick (8 days), Vacation (12 days), and Personal (3 days).
2. **Given** the dashboard is visible, **When** I look at the balance cards, **Then** I see a progress bar and a trend chart in each card matching the design.
3. **Given** I am on a mobile device, **When** I view the dashboard, **Then** the cards stack vertically for readability.

---

### User Story 2 - App Navigation (Priority: P1)

As a user, I want to see a sidebar navigation menu so that I can access different sections of the application.

**Why this priority**: Essential for application structure and future extensibility.

**Independent Test**: Can be tested by verifying the sidebar exists and contains the correct items.

**Acceptance Scenarios**:

1. **Given** the application is loaded, **When** I look at the sidebar, **Then** I see the application logo "LeaveFlow" and the correct menu items: Leave Requests, Calendar, Policies, History, Settings, Notification, User Profile.
2. **Given** "Leave Requests" is the current page, **When** I view the sidebar, **Then** the "Leave Requests" item is visually highlighted as active.

---

### User Story 3 - New Leave Request UI (Priority: P2)

As a user, I want to see a form to request new leave so that I know what information is required.

**Why this priority**: Core functionality of the application, even if submission is not yet functional.

**Independent Test**: Can be tested by filling out the form elements and verifying they are interactive.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I scroll to the "New Leave Request" section, **Then** I see fields for: Date (Start), End To, Leave Type (Dropdown), and Reason (Text area).
2. **Given** the form is visible, **When** I click the "Leave Type" dropdown, **Then** I see options (mocked) to select.

---

### User Story 4 - Recent Requests List (Priority: P2)

As a user, I want to see a list of my recent leave requests so that I can track their status.

**Why this priority**: Provides context and history to the user.

**Independent Test**: Can be tested by verifying the table displays the mock rows correctly.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I view the "Recent Requests" panel, **Then** I see a table with columns: Date, From, Status, and an actions menu icon.
2. **Given** the table is populated, **When** I look at the Status column, **Then** I see color-coded badges (e.g., Green for Approved, Yellow for Pending, Red for Rejected).

---

### Edge Cases

### Edge Cases

- What happens when the screen width is very small (e.g., mobile)? The Sidebar MUST collapse into a hamburger menu/drawer.
- What happens if the mock data service fails? The UI should display empty states or safe defaults.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a permanent sidebar navigation with the exact items from the design: Leave Requests, Calendar, Policies, History, Settings, Notification, User Profile.
- **FR-002**: System MUST render the Dashboard as the default view.
- **FR-003**: System MUST display three specific balance cards: "Sick" (Blue theme), "Vacation" (Green theme), "Personal" (Purple theme).
- **FR-004**: Each balance card MUST include a numeric day count, a progress bar, and a decorative line chart implemented via CSS/SVG approximations (no external charting libraries).
- **FR-005**: System MUST display a "New Leave Request" form with: "Date", "End To" (Native Date Inputs), "Leave Type" (Select), and "Reason" (Textarea).
- **FR-006**: System MUST display a "Recent Requests" widget with a table showing: "Date", "From" (Name), "Status" (Badge), and a standard "three-dot" menu icon.
- **FR-007**: The "Status" badges MUST use semantic colors: Approved (Green), Pending (Yellow), Rejected (Red).
- **FR-008**: All data displayed MUST be hardcoded mock data for this phase.
- **FR-009**: The UI MUST use a modern typography (e.g., Sans-serif) and rounded corners on cards/inputs to match the "clean" aesthetic.
- **FR-010**: System MUST use Tailwind CSS for all styling and layout.
- **FR-011**: The "User Profile" item in the sidebar MUST open a popover menu containing "Settings" and "Logout" options when clicked.

### Key Entities *(include if feature involves data)*

- **LeaveBalance**: (Mock) Type (Sick/Vacation/Personal), DaysRemaining, TotalDays.
- **LeaveRequest**: (Mock) Date, EndDate, Type, Reason, Status, RequesterName.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The implemented UI matches the provided design screenshot with high visual fidelity (Verified by visual review).
- **SC-002**: The application renders without layout breakage on viewport widths from 375px (Mobile) to 1920px (Desktop).
- **SC-003**: 100% of the navigation items listed in FR-001 are present and clickable (even if they link to placeholders).
- **SC-004**: The dashboard loads instantly (< 100ms) since data is local/mock.

## Assumptions

- Users will use a modern browser (Chrome/Edge/Firefox/Safari).
- No actual backend connection is required; all data is JSON/Static in the frontend code.
- "From" in Recent Requests refers to the requester's name (design shows "John Doe").
