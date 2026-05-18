# Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack, TypeScript, TailwindCSS, JWT authentication, role-based access control, filtering, pagination, CSV export, and Docker.

## Tech Stack

- Frontend: React, TypeScript, Vite, TailwindCSS
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose
- Auth: JWT, bcrypt password hashing
- Extras: Debounced search, CSV export, Admin/Sales roles, Docker, dark mode

## Project Structure

```text
.
├── backend
│   ├── src
│   │   ├── config
│   │   ├── controllers
│   │   ├── middleware
│   │   ├── models
│   │   ├── routes
│   │   ├── types
│   │   ├── utils
│   │   └── validators
│   └── package.json
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── context
│   │   ├── hooks
│   │   ├── lib
│   │   ├── pages
│   │   └── types
│   └── package.json
└── docker-compose.yml
```

## Local Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The backend runs on `http://localhost:5000`.

If `MONGODB_URI` is missing or MongoDB is not reachable in development, the API falls back to an in-memory store so the dashboard can be tested locally. Use Docker or a real MongoDB URI for persistent data.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### 3. Docker

```bash
docker compose up --build
```

This starts MongoDB, the backend API, and the frontend.

## Roles

- `admin`: can view, create, update, export, and delete all leads.
- `sales`: can view, create, update, and export their own leads. Delete is restricted to admins.

Registration accepts a role for assignment review/demo purposes. In production, admin creation should be controlled by an invite or seed process.

## API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require:

```http
Authorization: Bearer <token>
```

### Auth

#### Register

`POST /auth/register`

```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "Password123",
  "role": "admin"
}
```

#### Login

`POST /auth/login`

```json
{
  "email": "admin@example.com",
  "password": "Password123"
}
```

#### Current User

`GET /auth/me`

### Leads

#### List Leads

`GET /leads?page=1&status=Qualified&source=Instagram&search=Rahul&sort=latest`

Supported query params:

- `page`: page number, limit is fixed at 10
- `status`: `New`, `Contacted`, `Qualified`, `Lost`
- `source`: `Website`, `Instagram`, `Referral`
- `search`: name or email search
- `sort`: `latest` or `oldest`

#### Create Lead

`POST /leads`

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "Qualified",
  "source": "Instagram"
}
```

#### Get Lead

`GET /leads/:id`

#### Update Lead

`PATCH /leads/:id`

```json
{
  "status": "Contacted"
}
```

#### Delete Lead

`DELETE /leads/:id`

Admin only.

#### Export CSV

`GET /leads/export?status=Qualified&source=Instagram&search=Rahul&sort=latest`

Exports the filtered lead list as CSV.

## Scripts

Backend:

```bash
npm run dev
npm run build
npm start
npm run lint
```

Frontend:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```
