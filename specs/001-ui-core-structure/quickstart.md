# Quickstart: UI Core & Dashboard

## Prerequisites
- Node.js 18+
- Angular CLI (`npm install -g @angular/cli`)

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Mock Server (Optional)**
   *Currently using in-memory mock services.*

3. **Start Application**
   ```bash
   ng serve
   ```
   Access at `http://localhost:4200`

## Mock Data Configuration
Mock data is located in `src/app/core/mock/`. To modify default state, edit `mock-dashboard.service.ts`.

## Architecture Notes
- **Styling**: Edit `src/styles.css` for global Tailwind directives.
- **Layout**: Main layout logic is in `src/app/layout/main-layout/`.
