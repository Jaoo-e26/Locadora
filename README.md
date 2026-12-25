# Vehicle Rental Management System

A full-stack vehicle rental application developed as an academic project for the Web Frameworks course. It provides user authentication, vehicle management, and rental/return workflows through a React frontend and a REST API.

## Features

- User registration and login with JWT authentication.
- Vehicle registration and lookup.
- Vehicle listing with availability filters.
- Rental creation and vehicle return.
- Automatic rental cost calculation based on the number of rental days.
- Authenticated API endpoints and user-specific rental listing.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Axios |
| Backend | Node.js, Express, TypeScript |
| Database | MySQL |
| ORM | Prisma |
| Authentication | JSON Web Tokens (JWT), bcryptjs |

## Prerequisites

- Node.js 20.19 or later.
- MySQL 8 running locally or on an accessible server.
- npm.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Jaoo-e26/Locadora.git
cd Locadora
```

### 2. Set up the database

Create the database in MySQL:

```sql
CREATE DATABASE locadora;
```

### 3. Configure and run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Update the `.env` file with your local database credentials and a JWT secret:

```env
PORT=3333
JWT_SECRET="your-secret-key"
DATABASE_URL="mysql://username:password@localhost:3306/locadora"
```

Generate the Prisma client, apply the migrations, and start the API:

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

The API will be available at `http://localhost:3333`.

### 4. Configure and run the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173` and is configured to communicate with the API at `http://localhost:3333` (see `frontend/src/services/api.ts`).

## API Reference

Protected endpoints require an `Authorization: Bearer <token>` header. The token is returned after a successful login.

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/saude` | API health check | No |
| POST | `/auth/registro` | Register a user | No |
| POST | `/auth/login` | Authenticate and return a JWT | No |
| POST | `/veiculos` | Create a vehicle | Yes |
| GET | `/veiculos` | List vehicles; optionally filter with `?status=DISPONIVEL` or `?status=ALUGADO` | Yes |
| GET | `/veiculos/:id` | Get a vehicle by ID | Yes |
| POST | `/locacoes` | Create a rental | Yes |
| GET | `/locacoes` | List rentals for the authenticated user | Yes |
| PATCH | `/locacoes/:id/devolucao` | Return a vehicle and calculate the total | Yes |

> **Note:** The endpoint paths and status values are kept as implemented in the API.

## Business Rules

- Only vehicles with the `DISPONIVEL` status can be rented.
- Creating a rental changes the vehicle status to `ALUGADO`; returning it makes it available again.
- The expected return date must be in the future.
- Rental cost is calculated using the number of rental days, rounded up with a minimum of one day, multiplied by the daily rate.
- Only the user who created a rental can return that vehicle.
- A rental cannot be returned more than once.

## Project Structure

```text
Locadora/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── controllers/
│       ├── lib/
│       ├── middlewares/
│       └── routes/
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        └── services/
```

## Project Context

This application was built as an academic project to practice full-stack web development, REST API design, authentication, database modeling, and frontend/backend integration.

## Author

**João Emanuel**  
[GitHub](https://github.com/Jaoo-e26)
