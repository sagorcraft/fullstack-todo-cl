# Fullstack Todo (React + Node + Express + MongoDB)

## Features
- Register / login; session ta httpOnly cookie te thake (JavaScript theke pora jay na)
- Protiti user er alada todo
- Todo add, edit (double-click ba ✎), complete, delete, clear completed
- Priority (low/medium/high) ar due date; date par hoye gele "Overdue" lal rong e
- Search, filter (All/Active/Completed), sort (My order / Newest / Due date / Priority)
- "My order" sort e drag-and-drop kore order bodlano jay
- Dark / light theme (sun/moon button), purple-blue gradient header, mobile responsive
- Animated banner: shifting gradient, waves, halka bubble; Create box er upor ekta cute biral
- Todo complete korle confetti; delete korle 5 second Undo; ↑ ↓ arrow diye reorder (phone e-o)
- Quick due date (Today / Tomorrow / Next week), filter e gonona, loading skeleton, password show/hide
- Tornado button: pura layout ure elomelo hoy, tarpor abar jaygay fire ashe

## Local e chalano
1. `server/.env` banan (`server/.env.example` copy kore): `MONGO_URI`, `JWT_SECRET`.
2. Duita terminal e:
   ```
   cd server && npm install && npm run dev     # http://localhost:5000
   cd client && npm install && npm run dev     # http://localhost:5173
   ```
   Vite `/api` request gulo backend e proxy kore.

## Production / Deploy
Ekta server theke API ar React app dutoi serve hoy (same domain, tai cookie shohoje kaj kore).

```
npm run build                     # server + client install, client build
NODE_ENV=production npm start     # Express serves client/dist
```

**Render** (ba Railway) e:
- New → Web Service → ei GitHub repo
- Build command: `npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`
- MongoDB Atlas → Network Access e host er IP (ba `0.0.0.0/0`) allow korun

## API
Login er por auth cookie automatically jay. Todo route gulo login chara `401` dey.

| Method | Route                  | Body / Kaj |
|--------|------------------------|------------|
| POST   | /api/auth/register     | `{ name, email, password }` |
| POST   | /api/auth/login        | `{ email, password }` |
| POST   | /api/auth/logout       | cookie muche dey |
| GET    | /api/auth/me           | current user |
| GET    | /api/todos             | nijer sob todo |
| POST   | /api/todos             | `{ title, priority?, dueDate? }` |
| PATCH  | /api/todos/:id         | `{ title?, completed?, priority?, dueDate? }` |
| DELETE | /api/todos/:id         | ekta todo delete |
| DELETE | /api/todos/completed   | completed gulo delete |
| PUT    | /api/todos/reorder     | `{ ids: [...] }` notun order e |

`priority`: `low` | `medium` (default) | `high`. `dueDate`: `YYYY-MM-DD`, ba `null` dile muche jay.
