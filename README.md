# BFHL — Chitkara Full Stack Engineering Challenge · Round 1

A REST API + React frontend for hierarchical tree processing.

## Project Structure

```
bfhl/
├── server/          # Express API
│   └── index.js
├── client/          # React (Vite) frontend
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── index.html
└── README.md
```

---

## Quick Start (local)

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Run the API

```bash
cd server
node index.js          # runs on http://localhost:3001
```

### 3. Run the frontend (in a second terminal)

```bash
cd client
npm run dev            # runs on http://localhost:5173
```

The Vite dev server proxies `/bfhl` requests to the API automatically.

---

## Before You Deploy

Open `server/index.js` and replace the identity fields at the top:

```js
const USER_ID           = 'yourname_ddmmyyyy';       // e.g. 'johndoe_17091999'
const EMAIL_ID          = 'your.email@chitkara.edu.in';
const COLLEGE_ROLL_NUMBER = '21XXXXXX';
```

---

## Deploying the API (Render — free tier)

1. Push this repo to GitHub (make it public).
2. Go to https://render.com → **New Web Service**.
3. Connect your repo, set **Root directory** to `server`.
4. Build command: `npm install`
5. Start command: `node index.js`
6. Deploy — note your URL, e.g. `https://bfhl-api.onrender.com`

---

## Deploying the Frontend (Vercel)

1. Go to https://vercel.com → **New Project** → import your repo.
2. Set **Root directory** to `client`.
3. Add an environment variable:
   - `VITE_API_URL` = `https://bfhl-api.onrender.com` (your Render URL)
4. Deploy.

---

## API Reference

### `POST /bfhl`

**Request**
```json
{
  "data": ["A->B", "A->C", "B->D", "hello", "1->2"]
}
```

**Response**
```json
{
  "user_id": "johndoe_17091999",
  "email_id": "john.doe@chitkara.edu.in",
  "college_roll_number": "21CS1001",
  "hierarchies": [
    { "root": "A", "tree": { "A": { "B": {}, "C": {} } }, "depth": 2 }
  ],
  "invalid_entries": ["hello", "1->2"],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

### Processing rules handled
- ✅ Valid format: `X->Y` (single uppercase A–Z letters only)
- ✅ Invalid: empty, wrong separator, multi-char nodes, self-loops, non-uppercase
- ✅ Deduplicated edges (first occurrence wins; rest → `duplicate_edges`)
- ✅ Multi-parent diamond: first encountered parent wins
- ✅ Cycle detection → `has_cycle: true`, `tree: {}`
- ✅ Pure cycles → lexicographically smallest node as root
- ✅ Multiple independent trees per request
- ✅ Depth = longest root-to-leaf node count
- ✅ Tiebreaker on `largest_tree_root`: lex smallest root wins

---

## Submission checklist

- [ ] Replace identity fields in `server/index.js`
- [ ] Push to **public** GitHub repo
- [ ] Deploy API → get base URL
- [ ] Deploy frontend → set `VITE_API_URL` env var → get frontend URL
- [ ] Test: `curl -X POST <your-api-url>/bfhl -H "Content-Type: application/json" -d '{"data":["A->B"]}'`
- [ ] Fill the submission form with API URL, frontend URL, and GitHub URL
