###### Follow Order for Project Overview ####################################################################

1. README.md 
2. ARCHITECTURE.md 
3. BugsCorrection.md (5 Bugs Fixed)



# Annotation Activity Console - Setup & Overview

This project is a real-time internal dashboard for viewing and managing annotation tasks (image, audio, text). It is built with a focus on strict TypeScript typing, robust Redux state management, and real-time WebSocket data merging.

## Tech Stack
- **Framework**: Next.js (App Router) + React 18
- **Language**: TypeScript (Strict Mode)
- **State Management**: Redux Toolkit (Slices, Selectors, EntityAdapter)
- **Styling**: Tailwind CSS
- **Testing**: Jest + React Testing Library

---

## Getting Started

### 1. Prerequisites
- Node.js 18 or newer (tested on Node 22).

### 2. Start the Mock Server
The mock server provides the REST API, the WebSocket events, and the SSE streaming endpoint. It runs on port `4000`.

Open a terminal and run:
```bash
cd mock-server
npm install
npm run mock
```
*Note: The mock server must remain running in the background for the frontend to function.*

### 3. Start the Frontend
In a new terminal window, return to the root of the project and run:

```bash
# Install dependencies
npm install

# Start the Next.js development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## Running Tests

To execute the Jest testing suite, run:
```bash
npm run test
```
This will run tests against the Redux slice logic, the data normalizer, and core UI component interactions (like the TaskTable).

