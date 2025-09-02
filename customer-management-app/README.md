# Customer Management App (Qwipo Assignment)

Full-stack demo using **React + React Router**, **Node.js + Express**, and **SQLite** implementing required CRUD, validation, search, filters, pagination, and "Only One Address" logic.

## Quickstart

### 1) Server
```bash
cd server
npm install
npm run dev
```
Server runs at `http://localhost:5000`

### 2) Client
Open new terminal:
```bash
cd client
npm install
npm run dev
```
App runs at `http://localhost:5173`

> If your server URL differs, create a `.env` file in `client` with:
```
VITE_API_URL=http://localhost:5000/api
```

## Features Implemented
- Customers: Create, Read, Update, Delete
- Addresses: Add, List, Update, Delete
- Search: full-text (q) and by City, State, PIN
- Filters: apply + clear
- Pagination + sorting
- "Only One Address" flag (auto recalculated)
- Client + server validation
- Confirmation dialogs for destructive actions
- Basic toast notifications
- Responsive layout

## Testing
Minimal runtime tests are included via Node's test runner (can be extended).

## GitHub
Initialize repository in the project root and push:
```bash
git init
git add .
git commit -m "Qwipo assignment full-stack solution"
git branch -M main
git remote add origin <your_repo_url>
git push -u origin main
```
