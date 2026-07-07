# Project Decisions

This document outlines the core architectural and implementation decisions made during the development of the Annotation Activity Console.

## 1. Bug Fixes in `TaskTicker.tsx`
We found and fixed 5 distinct bugs in the provided `TaskTicker` component:
1. **Stale Closure (`tick` state)**: The `setInterval` was using `tick + 1`, which captured the initial state of `0` forever. Fix: Use the functional update pattern `setTick(prev => prev + 1)`.
2. **Unnecessary API Calls (404s)**: The `useEffect` fetching the task was running on mount when `selectedId` was `null`, resulting in a `404` error from the backend. Fix: Added an early return `if (!selectedId) return;`.
3. **Direct State Mutation**: The fetch handler was calling `prev.push(t)` which directly mutates the React state array, breaking React's reactivity. Fix: Returned a new array `[...prev, fixedTask]`.
4. **Sort Mutation**: `tasks.sort()` mutates the array in place, which is unsafe for React state. Fix: Spread into a new array before sorting `[...tasks].sort(...)`.
5. **Anti-pattern Key Prop**: The list used the map index `key={i}`, which causes rendering bugs if items re-order. Fix: Used the unique task ID `key={t.id}`.



##### Root cause for Bugs to Understand #############################################################

### 1. The Stale Closure Bug (tick state)
**Root Cause:** The `useEffect` that runs the timer has an empty dependency array `[]`, meaning it only runs once on mount. When it runs, it "captures" the initial value of `tick` (which is `0`). So every second, it just keeps running `setTick(0 + 1)`, freezing the timer at `1`.
**Why the fix is correct:** We changed it to `setTick(prev => prev + 1)`. This is React's functional update pattern, which bypasses the closure and guarantees you always have the most recent state.

### 2. The 404 Fetch Bug
**Root Cause:** The second `useEffect` listens to `selectedId`. But on the very first render, `selectedId` is `null`. The hook runs anyway and tries to fetch `http://localhost:4000/api/tasks/null`, which doesn't exist, causing a 404 error in the console.
**Why the fix is correct:** We added a simple early return guard: `if (!selectedId) return;`. This stops the fetch from firing until the user actually clicks a task.

### 3. Direct State Mutation (React Anti-Pattern)
**Root Cause:** Inside the fetch `.then()`, the code did `prev.push(t)`. `.push()` directly mutates the existing array in memory. React uses strict equality (`oldArray !== newArray`) to decide if it needs to re-render. Because the array reference didn't change, React doesn't know the data updated.
**Why the fix is correct:** We changed it to return a brand new array: `return [...prev, t]`. This gives React a new reference, triggering a proper re-render.

### 4. Sort Mutation
**Root Cause:** The code called `tasks.sort()`. In JavaScript, `.sort()` mutates the array in place. Just like the previous bug, mutating React state directly is dangerous and leads to unpredictable rendering glitches.
**Why the fix is correct:** We changed it to `[...tasks].sort(...)`. By spreading the tasks into a new array first, we safely sort a copy without touching the original React state.

### 5. Index as a Key Prop
**Root Cause:** In the `<ul>` map function, they used the array index as the React key (`key={i}`). Because this list is constantly re-sorting (newest first), the items change their position in the array. If you use the index as a key, React gets confused and might attach the wrong data or animations to the wrong row.
**Why the fix is correct:** We changed it to use the unique task ID (`key={t.id}`). This gives React a stable identifier that never changes, even if the row moves up or down in the list.


###### 2. Normalization & Messy Data ########################################################################
The mock payload was deliberately inconsistent. I opted to handle this at the boundary rather than polluting the application logic. 
- **Status mapping**: Handled all casing variants (e.g. `InProgress`, `in_progress`) down to strict union types (`todo | in-progress | done`).
- **Dates**: Gracefully handled timestamps that arrived as both epoch numbers and ISO strings by converting everything immediately to numeric milliseconds.
- **Missing Descriptions**: As the mock data provides no description, I provided a normalized fallback string (`This task involves processing ${type} data...`) so the UI component logic remains clean without null checks.

## 3. Real-time Merge Strategy
- **Redux `createEntityAdapter`**: Used RTK's entity adapter which provides highly optimized `upsertOne` and `updateOne` mutations. 
- **Graceful WebSocket Merging**: When a live WebSocket event arrives (e.g., `task.updated`), we dispatch an `updateTask` payload. If the task doesn't exist in our current paginated slice, the Redux adapter gracefully ignores it. This avoids crashing when an event targets a task beyond the current loaded page.
- **Auto-Reconnect**: The WebSocket connection handles unexpected closures by attempting an automatic reconnect after 3 seconds, ensuring high availability.

## 4. Security & Render Safety
The streamed AI summary contains deliberate XSS payloads (`<script>`, `<img onerror>`).
- **Strategy**: I rendered the markdown incrementally as it chunks in over SSE. To make this safe, I passed it through `react-markdown` backed by `rehype-sanitize`. 
- **Why it's safe**: `rehype-sanitize` explicitly strips out dangerous nodes like `script` tags and completely removes malicious attributes like `onerror` from images before they ever reach the DOM.
- **Component Lifecycle**: The SSE connection is strictly bound to the `useEffect` cleanup block. If a user closes the modal mid-stream, the connection is instantly aborted (`eventSource.close()`), preventing memory leaks and UI glitches.

## 5. Client-Side Persistence (IndexedDB)
- **Approach**: I used Redux listener middleware (in `cache.ts`) backed by `localforage`. Whenever the `tasks/fetchTasks/fulfilled` action fires, we serialize the entire task list to IndexedDB.
- **Stale Data UI**: When the app reloads, it instantly pulls the cached data from IndexedDB into Redux. To be "honest" to the user, we display a subtle `Showing Cached Data...` badge in the table header while the fresh data fetches in the background. Once the API call resolves, the UI effortlessly swaps to the fresh data.
