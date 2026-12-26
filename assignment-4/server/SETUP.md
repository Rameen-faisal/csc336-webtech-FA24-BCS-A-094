# How to run the server

**Database it expects:** MongoDB (running locally on the default port 27017). You do not need to create the database or collections: a database called `urban_threads` is created automatically. If you use MongoDB Atlas instead, put your Atlas connection string in `MONGODB_URI`.

1. Make sure MongoDB is running (on Windows the "MongoDB Server" service normally starts automatically).
2. In this `server/` folder, copy `.env.example` to `.env` (the default values work for a local install).
3. Install packages:
   ```
   npm install
   ```
4. Load the 17 products into the database (run once):
   ```
   npm run seed
   ```
5. Start the server:
   ```
   npm start
   ```
6. Open http://localhost:3000 in your browser.

## API routes

| Method | Route | Login needed | Success |
|---|---|---|---|
| GET | `/api/products` | no | 200 |
| GET | `/api/products/:id` | no | 200 (404 if missing) |
| POST | `/api/auth/register` | no | 201 |
| POST | `/api/auth/login` | no | 200 |
| POST | `/api/orders` | **yes** (Bearer token) | 201 |

Other status codes used: 400 (bad input), 401 (not logged in / wrong password), 404 (not found), 409 (email already registered), 500 (server error).
