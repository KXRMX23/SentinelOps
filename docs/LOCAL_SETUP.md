SentinelOps - Local Setup Guide

This guide explains how to configure and run SentinelOps in a local development environment.

SentinelOps is a local-first, zero-cost cloud operations and incident response platform. It combines a React frontend, TypeScript backend, PostgreSQL database, monitoring infrastructure, and optional local AI-assisted investigation.

1. Prerequisites

Install the following tools before starting:

Tool	Purpose
Git	Clone and manage the repository
Node.js and npm	Run the backend and frontend
Docker Desktop	Run monitoring infrastructure and the monitored application
PostgreSQL	Store application data (managed separately from the monitoring Compose stack)

VS Code	Development environment

Optional:

* Ollama for local AI-assisted incident analysis.

Ensure Docker Desktop is running before starting the monitoring infrastructure.

2. Clone the Repository

Clone the project:

git clone https://github.com/KXRMX23/SentinelOps.git
cd SentinelOps

Open the project in VS Code:

code .

3. Backend Setup

Navigate to the backend directory:

cd apps/backend

Install the backend dependencies:

npm install

Environment Configuration

Create a .env file inside apps/backend.

Configure the following variables:

DATABASE_URL="postgresql://USER:PASSWORD@localhost:5433/sentinelops?schema=public"
JWT_SECRET="replace_with_a_secure_random_secret"
OLLAMA_URL="http://localhost:11434"
OLLAMA_MODEL="your_installed_model_name"

Replace the database credentials and Ollama model name with values from your local environment.

The example database port 5433 matches the current local setup. Use the port configured for PostgreSQL on your own machine.

Ollama is optional. Configure OLLAMA_URL and OLLAMA_MODEL when using local AI-assisted analysis. Deterministic incident functionality remains available without Ollama.

Keep .env private. Never commit secrets or database credentials to Git.

Database and Prisma Setup

Ensure PostgreSQL is running and the sentinelops database exists.

Generate the Prisma client:

npx prisma generate

Apply the existing migrations:

npx prisma migrate deploy

Run the Backend

Start the development server:

npm run dev

The backend runs on:

http://localhost:5001

Health endpoints:

* http://localhost:5001/health
* http://localhost:5001/health/db

Backend Validation

Build the backend:

npm run build

4. Frontend Setup

Open a new terminal from the SentinelOps project root.

Navigate to the frontend directory:

cd apps/frontend

Install frontend dependencies:

npm install

Environment Configuration

The frontend supports an optional API base URL.

Create a .env file inside apps/frontend if you need to override the default:

VITE_API_BASE_URL=http://localhost:5001/api

If this variable is not configured, the frontend defaults to:

http://localhost:5001/api

Run the Frontend

Start the Vite development server:

npm run dev

Open the frontend:

http://localhost:5173

Frontend Validation

Build the frontend:

npm run build

Run lint checks:

npm run lint

5. Monitoring Infrastructure Setup

SentinelOps uses Docker Compose to run its monitored application and monitoring stack.

Ensure Docker Desktop is running.

From the SentinelOps project root, start the infrastructure:

docker compose -f infrastructure/docker/docker-compose.yml up -d --build

Services and Access URLs

Service	Local URL
Monitored Application	http://localhost:4001
Prometheus	http://localhost:9091
Grafana	http://localhost:3001
Loki	http://localhost:3100
Grafana Alloy	Internal container service (port 12345)

Grafana Login

The current local development configuration uses:

* Username: admin
* Password: admin

These are development credentials. Change them before exposing Grafana beyond your local environment.

Check Running Containers

docker compose -f infrastructure/docker/docker-compose.yml ps

View Container Logs

docker compose -f infrastructure/docker/docker-compose.yml logs -f

Stop Monitoring Infrastructure

docker compose -f infrastructure/docker/docker-compose.yml down

The named Docker volumes preserve Prometheus, Loki and Grafana data when containers are stopped and removed.

To remove the containers and their stored volumes as well, use:

docker compose -f infrastructure/docker/docker-compose.yml down -v

Warning: The -v option deletes the monitoring data stored in the Compose volumes.

6. Starting the Complete Platform

Start the components in the following order.

Step 1: Start PostgreSQL

Ensure your local PostgreSQL database is running and accessible using the DATABASE_URL configured in the backend environment file.

Step 2: Start Monitoring Infrastructure

From the project root:

docker compose -f infrastructure/docker/docker-compose.yml up -d --build

Step 3: Start the Backend

Open a terminal:

cd apps/backend
npm run dev

Step 4: Start the Frontend

Open another terminal:

cd apps/frontend
npm run dev

Step 5: Access SentinelOps

Open the frontend:

http://localhost:5173

Verify backend health:

http://localhost:5001/health

Verify database connectivity:

http://localhost:5001/health/db

7. Troubleshooting

Backend Cannot Connect to PostgreSQL

* Check that PostgreSQL is running.
* Verify the database name and credentials in apps/backend/.env.
* Confirm the configured database port.

Frontend Cannot Connect to the Backend

* Confirm the backend is running on port 5001.
* Check VITE_API_BASE_URL in the frontend environment configuration.

Monitoring Containers Are Unavailable

* Ensure Docker Desktop is running.
* Check container status using:

docker compose -f infrastructure/docker/docker-compose.yml ps

* Inspect service logs for errors.

Port Conflicts

* Check whether another process is already using the required port.
* Stop the conflicting process or adjust the local service configuration where supported.