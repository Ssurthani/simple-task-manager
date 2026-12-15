# Simple Task Manager

A small priority queue for work that changes as deadlines approach. Enter a task, choose an importance level and optionally set a due date. Refresh the queue tomorrow and tasks closer to their deadline will move up automatically.

![Task list showing three priority scores and the add form](docs/preview.png)

## Run the demo

Use Node.js 24 and npm. Start the API in one terminal from the repository root.

```sh
cd backend
npm ci
node server.js --demo
```

In a second terminal, start the web client from the repository root.

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. The API listens on `127.0.0.1:5000`. Demo mode stores tasks in memory and clears them on restart.

To persist tasks instead, set `MONGO_URI` in your local backend environment and run `node server.js` without the demo flag. Set `VITE_API_URL` when the API runs at a different address. The production build retains the original hosted API address as its fallback. Use sample tasks only in a shared demo, since this app has no sign-in.

## How the queue works

The [scoring function](backend/controllers/taskController.js) gives low, medium and high importance 2, 4 and 6 points. A deadline adds one point for each day inside a seven-day window, capped at seven for overdue or due-today items. An undated task gets zero deadline points. Dates use UTC.

| Task | Importance | Deadline | Score |
| --- | --- | --- | --- |
| Review invoice discrepancies | High | Today | 13 |
| Reconcile supplier statements | Medium | Tomorrow | 10 |
| Document the forecast | Low | In five days | 4 |

The API recalculates scores on every read. Earlier deadlines win ties, then titles sort alphabetically.

```mermaid
flowchart LR
  A[React form] -->|POST /tasks| B[Express API]
  B --> C{Storage}
  C --> D[(MongoDB)]
  C --> E[In-memory demo]
  B -->|GET /tasks| F[Rank by urgency and importance]
  F --> G[React list]
```

## Inspect and test

- [Form and list](frontend/src/App.jsx) show validation, loading and retry states.
- [Task routes](backend/routes/taskRoutes.js) accept a title, importance and optional ISO calendar date. The server computes the score.
- [Test cases](backend/test/priority.test.js) cover dates at month boundaries, invalid input, overdue tasks and stale scores.

Run `node --test` in the backend and `npm run build` in the frontend. For a quick end-to-end check, create the three tasks above, refresh, and compare their order and scores.

The project currently supports creation and listing. Editing, completion, and user accounts are outside its scope.
