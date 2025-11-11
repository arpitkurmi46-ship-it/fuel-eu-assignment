FuelEU Maritime Compliance Dashboard
This is a full-stack developer assignment to implement a FuelEU Maritime compliance platform. The project includes a React frontend dashboard and a Node.js backend API to manage routes, compliance balances (CB), banking, and pooling.

This project is built using a Hexagonal (Ports & Adapters) Architecture for both the frontend and backend to ensure a clean separation of concerns.

Screenshots
Here is a preview of the running application.

Routes Tab
View, filter, and manage all shipping routes. Set a baseline for comparison.
![Routes Tab](./screenshots/routes.png)
![Routes Tab](./screenshots/routes1.png)

Compare Tab
Visually compare non-baseline routes against the active baseline and the 2025 compliance target.
![Routes Tab](./screenshots/compare.png)

Banking Tab (Article 20)
Calculate a ship's Compliance Balance (CB) and apply banked surplus to a deficit.
![Routes Tab](./screenshots/Banking.png)

Pooling Tab (Article 21)
Add multiple ships to a pool, view the total pool balance, and execute a pool to share compliance balances.
![Routes Tab](./screenshots/pooling.png)

Architecture
This project strictly follows a Hexagonal (Ports & Adapters) architecture to isolate the core business logic from external frameworks, databases, and UI.

Backend Architecture
The core logic (domain, application, ports) has zero dependencies on Node.js, Express, or Prisma.

/backend
├── src/
│   ├── core/
│   │   ├── domain/         # Pure business entities (Route, Pool)
│   │   ├── application/    # Business logic (ComplianceService)
│   │   └── ports/          # Interfaces (IRouteRepository, IComplianceService)
│   │
│   ├── adapters/
│   │   ├── inbound/http/   # Express controllers & routes
│   │   └── outbound/postgres/ # Prisma repository implementations
│   │
│   └── infrastructure/
│       ├── db/             # Prisma schema, migrations, seed
│       └── server/         # Express server setup
│
└── tests/
    └── unit/             # Jest tests for core/application
Frontend Architecture
The same pattern is applied to the frontend, isolating React from the application's core data-handling logic.

/frontend
├── src/
│   ├── core/
│   │   ├── domain/         # Data types (Route, ComparisonData)
│   │   └── ports/          # (Not fully implemented in this minimal build)
│   │
│   ├── adapters/
│   │   ├── ui/             # React components, hooks, and pages
│   │   └── infrastructure/ # API client (Axios wrapper)
│   │
│   └── shared/
Tech Stack
Frontend: React, TypeScript, TailwindCSS, axios, recharts

Backend: Node.js, Express, TypeScript, Prisma

Database: PostgreSQL (running in Docker)

Testing: Jest, ts-jest, Supertest (tests for core logic included)

Getting Started
Follow these instructions to get both the backend and frontend running locally.

Prerequisites
Node.js (v18 or later)

Docker Desktop (must be running)

Git

1. Backend Setup
First, get the API server and database running.

Clone the repository (if you haven't already).

Navigate to the backend:

Bash

cd fuel-eu-assignment/backend
Create an environment file: Create a file named .env in the backend folder and add your database URL. (We fixed this during setup to use port 5433 and your credentials).

Code snippet

DATABASE_URL="postgresql://ArpitKurmi:goodjob@localhost:5433/fueleu"
Install dependencies:

Bash

npm install
Start the database:

Bash

docker compose up -d
Run database migrations: This will create all the tables.

Bash

npm run db:migrate
(When asked, name the migration init)

Seed the database: This will load the 5 sample routes.

Bash

npm run db:seed
Start the backend server:

Bash

npm run dev
✅ Your backend is now running at http://localhost:3001

2. Frontend Setup
Open a new, separate terminal for the frontend.

Navigate to the frontend:

Bash

cd fuel-eu-assignment/frontend
Install dependencies:

Bash

npm install
Start the frontend app:

Bash

npm start
✅ Your frontend will open automatically at http://localhost:3000

Testing
The backend includes unit tests for the critical business logic (compliance calculations, pooling).

To run the tests:

Navigate to the backend:

Bash

cd fuel-eu-assignment/backend
Run the Jest test suite:

Bash

npm run test
API Endpoints
The backend provides the following RESTful endpoints.

Routes
GET /api/routes: Get all routes.

GET /api/routes/comparison?year=YYYY: Get baseline vs. comparison routes.

POST /api/routes/:id/baseline: Set a route as the baseline.

Compliance
GET /api/compliance/cb?shipId=X&year=YYYY: Get the raw Compliance Balance.

GET /api/compliance/adjusted-cb?shipId=X&year=YYYY: Get the CB after all banking is applied.

Banking
POST /api/banking/bank: Bank a surplus.

POST /api/banking/apply: Apply banked surplus to a deficit.

Pools
POST /api/pools: Create a new pool.