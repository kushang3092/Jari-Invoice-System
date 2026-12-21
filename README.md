# Jari Invoice System

React (MUI) + Node.js (Express) + MongoDB. Admin creates users and enterprises; each user creates their own parties and invoices.

## 1. Run the backend
```
cd server
npm install
cp .env.example .env        # set MONGO_URI and a long random JWT_SECRET
npm run create-admin -- admin YourPassword   # one-time: creates the only admin
npm run dev
```
(Or insert the admin manually in the `users` collection: `{ username, password: <bcrypt hash>, role: "admin" }`.)

## 2. Run the frontend
```
cd client
npm install
npm run dev                 # http://localhost:5173 (calls to /api go to localhost:5000)
```
For production: `npm run build`, then host `client/dist` and set `VITE_API_URL` to your server URL + `/api` before building.

## How it works
- **Admin** logs in -> Enterprises (add enterprise, assign it to a user) and Users (create user, reset password).
- **User** logs in -> Create invoice, Show records, Add new party details. A user only ever sees their own enterprises, parties and invoices.
- Invoice numbers are automatic: 1, 2, 3... counted separately for each enterprise.
- Tax: CGST 2.5% + SGST 2.5% (shown as IGST 5%). Grand total = taxable amount + 5% (matches the sample invoice: 87,600 + 4,380 = 91,980). Totals are recalculated on the server when saving.
- Each saved invoice keeps a copy of the party/enterprise details, so editing a party later never changes old invoices.
- Open any record and press Print to print it in the paper-invoice layout.

## Collections
users, enterprises, parties, invoices, counters (invoice sequence).
