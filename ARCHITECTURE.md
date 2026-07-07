# Project Architecture and Flow

This document provides a deep dive into the application's hierarchical calling structure, folder layout, and real-time data flow.

---

## 1. Directory Structure

The project relies on the Next.js `src/` directory convention, enforcing a clean separation of concerns.

```text
src/
├── app/
│   ├── layout.tsx         # Root layout; wraps the app in the Redux StoreProvider
│   ├── page.tsx           # Main entry point; renders the dashboard UI
│   └── globals.css        # Tailwind directives and global styles
├── components/
│   ├── TaskTable.tsx      # Core UI component; paginates, filters, and displays tasks
│   ├── TaskTicker.tsx     # A live scrolling ticker for recent activity (debugged in Part 2)
│   ├── TaskDetailModal.tsx# A modal displaying detailed information for a selected task
│   └── AISummary.tsx      # Handles SSE streaming & safe Markdown rendering
├── hooks/
│   └── useTaskFeed.ts     # Global WebSocket hook; dispatches live events to Redux
├── store/
│   ├── store.ts           # Redux store configuration and middleware setup
│   ├── hooks.ts           # Typed wrappers for useDispatch and useSelector
│   └── tasksSlice.ts      # Core state logic (fetch thunks, EntityAdapter, memoized selectors)
├── types/
│   └── task.ts            # Strict TypeScript interfaces defining the normalized domain
└── utils/
    ├── normalize.ts       # Parses, sanitizes, and normalizes the messy mock API data
    └── cache.ts           # LocalForage logic for persisting Redux state to IndexedDB
```

---

## 2. Application Flow (How the Project Runs)

### A. Initial Load & Caching (The "Cold Start")
1. The user navigates to `localhost:3000`. `app/page.tsx` renders.
2. Inside `page.tsx`, the `useTaskFeed()` custom hook is invoked immediately to establish the WebSocket connection.
3. The `TaskTable` component mounts and triggers `fetchTasks()` via Redux.
4. **Hydration**: Inside the `fetchTasks` thunk, the app checks if `isInitialized` is true. If false, it pauses, reads the old state from `IndexedDB` via `localforage`, and dispatches it to Redux. The UI instantly shows the cached data with a "Showing Cached Data..." indicator.
5. **Fresh Fetch**: The thunk then hits the REST API (`/api/tasks`). The raw, messy data is passed through `normalizeTasks()`, cleaning up casing, timestamps, and missing fields.
6. The fresh data overwrites the Redux state, the UI indicator disappears, and the fresh data is silently persisted back to IndexedDB.

### B. Real-time Merging (The WebSocket Flow)
1. The `useTaskFeed` hook listens to `ws://localhost:4000/ws`.
2. When an event fires (e.g., `task.updated`), the hook parses the JSON and strictly maps the payload (e.g., forcing `InProgress` to `in-progress`).
3. It dispatches the `updateTask` action directly to Redux.
4. The `tasksSlice` uses Redux Toolkit's `createEntityAdapter.updateOne` to surgically merge the changes into the state tree. 
5. Because the UI components (`TaskTable`) are observing the state via memoized selectors, the row updates instantly without a manual page refresh.

### C. AI Streaming (The SSE Flow)
1. The user clicks a task row in the `TaskTable`, which sets `selectedTaskId` in local React state and opens the `TaskDetailModal`.
2. The modal renders the `AISummary` component, passing down the `taskId`.
3. `AISummary` mounts and triggers a `useEffect` that immediately opens an `EventSource` connection to the SSE endpoint.
4. As raw chunks arrive, they are concatenated into local React state (`summary`).
5. The `summary` string is passed into `react-markdown`.
6. **Security Check**: Before rendering, `rehype-sanitize` strips out the malicious `<script>` and `<img onerror>` payloads provided by the mock server, ensuring the HTML is safe to mount in the DOM.
7. If the user closes the modal mid-stream, the `useEffect` cleanup function fires `eventSource.close()`, killing the network request and preventing memory leaks.
