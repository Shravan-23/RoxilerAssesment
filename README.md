# Store Ratings App

Simple full stack project for the Roxiler coding challenge.
People can rate stores from 1 to 5. Login is same for everyone, screens change based on role.

## Tech used

- Backend - Express.js
- DB - MySQL (Sequelize)
- Frontend - React (Vite)

## How to run

Make sure MySQL is running first.

I used these DB details (change in `backend/.env` if yours are different):

```
DB_USER=root
DB_PASS=root
DB_NAME=store_ratings
```

Create the database:

```sql
CREATE DATABASE store_ratings;
```

Backend:

```bash
cd backend
npm install
npm run seed
npm run dev
```

Frontend (new terminal):

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173  
API is on http://localhost:5000

## Test accounts

After running seed:

```
Admin        -> admin@roxiler.com  / Admin@123
Normal user  -> user@roxiler.com   / User@1234
Store owner  -> owner@roxiler.com  / Owner@123
```

Note: email should be typed in lowercase only.

## What each role can do

Admin
- see total users, stores, ratings
- add users / admins / stores
- view and filter users & stores
- sorting on the tables

Normal user
- signup + login
- search stores, submit/update rating
- change password

Store owner
- see avg rating of their store
- see who rated their store
- change password

## Form checks

- Name: min 20, max 60
- Address: max 400
- Password: 8-16, must have 1 uppercase and 1 special char
- Email: valid format, lowercase only

## Folder

```
backend/   -> server, routes, models, seed
frontend/  -> react pages
```
