# Minders App

A task management app built with the NPE Toolkit, featuring stubbed Firebase data for local development.

## Features

- Task list with priority indicators (high/medium/low)
- Task states (new, active, waiting, done)
- Project grouping
- Tags support
- Pinned tasks
- Due dates

## Project Structure

```
apps/minders/
├── common/
│   └── Minder.ts           # Data models (Minder, Project)
├── client/
│   ├── MockDataStore.tsx   # Stubbed Firebase data provider
│   ├── App.tsx             # Main app component
│   └── screens/
│       └── MinderListScreen.tsx  # Main list screen
├── web-simulator/
│   ├── index.html          # Standalone web simulator
│   └── server.js           # Simple HTTP server
└── package.json            # Dependencies and scripts
```

## Running the Web Simulator

The web simulator provides a standalone preview of the app that works in any browser without requiring full Expo setup.

### Quick Start

```bash
cd apps/minders/web-simulator
node server.js
```

Then open http://localhost:3000 in your browser.

### Taking Screenshots

Open the simulator in Chrome/Firefox and use the browser's built-in screenshot tools:
- **Chrome**: Press F12 → Cmd/Ctrl+Shift+P → Type "screenshot" → Select "Capture full size screenshot"
- **Firefox**: Press F12 → Click the device icon → Select "Take screenshot"

## Running with Expo (Full App)

For the full React Native app with navigation and all toolkit features:

```bash
cd apps/minders
yarn install
yarn web
```

## Sample Data

The mock data store includes 8 sample tasks across two projects (Work and Personal):

| Task | Priority | State | Project |
|------|----------|-------|---------|
| Review Q4 planning document | High | Active (Pinned) | Work |
| Prepare presentation for Monday | High | Active (Pinned) | Work |
| Fix bug in login flow | High | New | Work |
| Buy groceries | Medium | New | Personal |
| Plan weekend trip | Medium | New | Personal |
| Read "Atomic Habits" | Low | Active | Personal |
| Schedule dentist appointment | Low | Waiting | Personal |
| Update resume | Medium | Done | Personal |

## Architecture

### Mock Data Store

The `MockDataStore.tsx` provides a drop-in replacement for Firebase that:
- Uses in-memory storage
- Simulates network delay (100ms)
- Supports all DataStore operations (get, create, update, remove, query)
- Includes realistic sample data

### Data Models

```typescript
@Model({name: 'minders'})
class Minder extends BaseModel {
  title: string;
  text?: string;
  priority: 'high' | 'medium' | 'low';
  state: 'new' | 'active' | 'waiting' | 'done';
  pinned?: boolean;
  dueDate?: number;
  project?: string;
  tags?: string[];
}
```

## Customizing

To add more sample data, edit the `SAMPLE_MINDERS` array in:
- `client/MockDataStore.tsx` (for React Native app)
- `web-simulator/index.html` (for web simulator)
