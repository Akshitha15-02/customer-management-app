# Qwipo Server (Express + SQLite)

## Setup
```bash
cd server
npm install
npm run dev
```
Starts on http://localhost:5000

## API Summary
- `POST /api/customers`
- `GET /api/customers?q=&city=&state=&pin=&page=&pageSize=&sortBy=&sortDir=`
- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`
- `POST /api/customers/:id/addresses`
- `GET /api/customers/:id/addresses`
- `PUT /api/addresses/:addressId`
- `DELETE /api/addresses/:addressId`
- `GET /api/search/multiple-addresses`
- `POST /api/customers/:id/only-one-address/recalculate`
```
