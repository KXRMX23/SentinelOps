SentinelOps

AI-Powered Cloud Operations & Incident Response Platform

SentinelOps is a production-style, local-first cloud operations and incident response platform designed to monitor application infrastructure, detect operational failures, investigate incidents, correlate metrics and logs, generate root-cause hypotheses, and recommend controlled recovery actions.

The platform combines deterministic incident intelligence, infrastructure monitoring, centralized logging, optional local AI-assisted analysis, and human-controlled recovery workflows into a unified operations platform.

Project Detail	Description
Project	SentinelOps
Development roadmap	20 days
Development model	Local-only simulation
Target additional spending	₹0
Status	Implementation completed; final documentation and verification in progress

Overview

SentinelOps simulates production-style Site Reliability Engineering (SRE), DevOps, and incident response workflows in a local development environment.

It is designed to:

* Monitor application health and infrastructure metrics.
* Detect operational failures and anomalies.
* Generate incidents from monitoring alerts.
* Correlate application logs and metrics.
* Investigate potential root causes.
* Generate contextual AI-assisted explanations.
* Recommend predefined recovery playbooks.
* Require authorized human approval for recovery operations.
* Maintain audit records of operational decisions.
* Preserve incident history and recovery outcomes.
* Provide an integrated incident management dashboard.

The deterministic incident intelligence engine remains functional without the optional local AI runtime.

Key Features

1. Monitoring and Observability

* Application health monitoring.
* Prometheus metrics collection.
* Configurable alert rules.
* Grafana dashboards and visualization.
* Loki centralized log aggregation.
* Grafana Alloy Docker log collection and forwarding.
* Monitored application failure and recovery scenarios.

2. Incident Management

* Automated incident creation from monitoring alerts.
* Incident severity classification.
* Incident lifecycle management.
* Persistent incident records.
* Backend REST APIs for incident operations.

3. Incident Intelligence

* Metrics and log correlation.
* Threshold-based anomaly detection.
* Baseline comparisons.
* Incident severity scoring.
* Deterministic root-cause hypotheses.
* Investigation results through backend APIs.

4. Local AI-Assisted Analysis

* Optional Ollama integration.
* Contextual application log interpretation.
* Incident explanations.
* Root-cause hypotheses.
* Remediation recommendations.
* Deterministic fallback when AI is unavailable.

5. Controlled Recovery

* Predefined recovery playbooks.
* Role-based approval controls.
* Recovery decision validation.
* Recovery action status tracking.
* Audit logging.
* Post-action health verification.

AI-generated recommendations cannot independently execute arbitrary system commands or authorize recovery operations.

6. Operations Dashboard and Audit History

* React-based operations dashboard.
* Authentication and role-based access.
* Incident details and intelligence.
* Investigation findings.
* Metrics and log correlation information.
* Recovery action information.
* Dedicated Audit Logs dashboard.
* Authenticated audit retrieval API.
* Incident history and recovery outcomes.

System Architecture

SentinelOps follows a modular architecture consisting of the following components:

Component	Responsibility
Frontend	Operations dashboard and incident management
Backend	REST APIs, authentication, RBAC and orchestration
Monitored Application	Simulated application, metrics, health checks and logs
Incident Engine	Alert ingestion, incident classification and investigation
Monitoring Layer	Prometheus metrics and Grafana visualization
Logging Layer	Loki log aggregation and Alloy forwarding
Local AI Layer	Optional Ollama-based contextual analysis
Recovery Engine	Playbooks, approval controls and recovery tracking
Database	PostgreSQL persistence through Prisma

Incident Response Workflow

Monitored Application
        |
        v
Prometheus Metrics
        |
        v
Alert Detection and Ingestion
        |
        v
Incident Creation and Classification
        |
        v
Metrics and Log Correlation
        |
        v
Incident Investigation
        |
        +----------------------+
        |                      |
        v                      v
Deterministic Analysis    Optional Local AI
        |                      |
        +----------+-----------+
                   |
                   v
          Recovery Recommendations
                   |
                   v
             Human Approval
                   |
                   v
           Recovery Playbooks
                   |
                   v
          Health Verification
                   |
                   v
              Audit Records
                   |
                   v
           Incident Dashboard

For detailed architectural information, see System Architecture.

Technology Stack

Component	Technology
Frontend	React 19, TypeScript
Frontend Tooling	Vite, Tailwind CSS
Backend	Node.js, Express 5, TypeScript
Database	PostgreSQL
ORM	Prisma 7 with PostgreSQL adapter
Containers	Docker
Orchestration	Docker Compose
Metrics	Prometheus
Dashboards	Grafana
Centralized Logging	Loki
Log Collection	Grafana Alloy
Local AI	Ollama
CI/CD	GitHub Actions
Version Control	Git and GitHub

Repository Structure

SentinelOps/
|-- .github/
|   `-- workflows/
|-- apps/
|   |-- backend/
|   |   |-- prisma/
|   |   |-- src/
|   |   `-- package.json
|   `-- frontend/
|       |-- src/
|       `-- package.json
|-- architecture/
|   `-- architecture.md
|-- docs/
|   |-- PROJECT_SCOPE.md
|   |-- ROADMAP.md
|   |-- LOCAL_SETUP.md
|   `-- DAY_19_SECURITY_TESTING.md
|-- infrastructure/
|   `-- docker/
|       `-- docker-compose.yml
|-- monitoring/
|   |-- alloy/
|   |-- grafana/
|   |-- loki/
|   `-- prometheus/
|-- packages/
|-- scripts/
|-- services/
|   `-- monitored-app/
|-- tests/
|-- .gitignore
`-- README.md

Local Development Setup

Prerequisites

Install the following tools:

* Git
* Node.js and npm
* Docker Desktop with Docker Compose
* PostgreSQL

Optional:

* Ollama for local AI-assisted analysis.

1. Clone the Repository

git clone https://github.com/KXRMX23/SentinelOps.git
cd SentinelOps

2. Start PostgreSQL

Provide a local PostgreSQL instance and create a database named sentinelops.

Ensure that the PostgreSQL host, port, username and password match the backend connection string.

3. Configure Backend Environment Variables

Create an .env file inside apps/backend.

See the Environment Configuration section.

Never commit real credentials or secrets.

4. Install Backend Dependencies

cd apps/backend
npm install

5. Apply Database Migrations

From the apps/backend directory:

npx prisma generate
npx prisma migrate deploy

This applies the existing Prisma migration history without creating a new development migration.

6. Start the Backend

From apps/backend:

npm run dev

The backend defaults to port 5001.

7. Install and Start the Frontend

Open a separate terminal from the repository root:

cd apps/frontend
npm install
npm run dev

The frontend uses Vite and defaults to port 5173.

The frontend API base URL defaults to:

http://localhost:5001/api

It can be overridden using VITE_API_BASE_URL.

8. Start Monitoring Infrastructure

From the repository root:

docker compose -f infrastructure/docker/docker-compose.yml up -d --build

This starts:

* Monitored application
* Prometheus
* Grafana
* Loki
* Grafana Alloy

Important: PostgreSQL, backend and frontend are started separately. They are not included in the current monitoring Compose configuration.

For the complete step-by-step installation procedure, see Local Setup Guide.

Environment Configuration

Create apps/backend/.env with the following configuration:

DATABASE_URL="postgresql://<username>:<password>@localhost:<port>/sentinelops?schema=public"
JWT_SECRET="<your-long-random-secret>"
OLLAMA_URL="http://localhost:11434"
OLLAMA_MODEL="<your-installed-model-name>"

Replace the placeholders with your local configuration.

Variable	Purpose
DATABASE_URL	PostgreSQL connection string
JWT_SECRET	JWT signing secret
OLLAMA_URL	Local Ollama endpoint
OLLAMA_MODEL	Selected local AI model
PORT	Optional backend port override

Ollama is optional for deterministic incident detection and investigation. AI-assisted analysis requires a separately installed and running Ollama instance with the selected model available.

Never commit .env files, database passwords, JWT secrets or other sensitive credentials.

Local Service Endpoints

Service	Local URL
Frontend	http://localhost:5173
Backend API	http://localhost:5001/api
Backend Health	http://localhost:5001/health
Database Health	http://localhost:5001/health/db
Monitored Application	http://localhost:4001
Prometheus	http://localhost:9091
Grafana	http://localhost:3001
Loki	http://localhost:3100
Grafana Alloy	Internal container service, port 12345

Grafana Development Credentials

The current Docker Compose configuration uses:

* Username: admin
* Password: admin

Change these defaults before exposing Grafana beyond a trusted local development environment.

Stopping Monitoring Infrastructure

docker compose -f infrastructure/docker/docker-compose.yml down

This stops the monitoring containers while retaining their named persistent volumes.

To delete persistent monitoring data as well, use the down -v option only when intentionally removing that data.

Security and Recovery Safety

SentinelOps follows a human-controlled recovery model.

Security mechanisms include:

* JWT-based authentication.
* Role-based access control.
* Request validation.
* Restricted recovery operations.
* Explicit human approval requirements.
* Predefined recovery playbooks.
* Audit logging.
* Post-action health verification.

The AI layer is advisory. It cannot independently authorize recovery operations or execute unrestricted shell commands.

SentinelOps is a local production-style simulation and is not presented as a hardened production deployment.

Testing and Validation

Day 19 included security, failure and regression testing.

Verified areas included:

* Authentication and authorization responses.
* Invalid JWT handling.
* Recovery decision input validation.
* Database outage and recovery.
* Prometheus monitored-target failure and recovery.
* Fresh log ingestion into Loki.
* Recovery audit persistence.
* Backend production build.
* Frontend production build.
* Service health endpoints.
* Git working tree integrity.

Both backend and frontend production builds completed successfully.

Detailed results and known limitations are documented in Day 19 - Security and Failure Testing.

Documentation

Document	Description
Project Scope	Objectives, requirements and project boundaries
Development Roadmap	Fixed 20-day development plan
System Architecture	Architecture and operational workflow
Local Setup Guide	Local installation and startup instructions
Day 19 Security Testing	Security and failure testing evidence

Zero-Budget Development Strategy

SentinelOps follows a strict ₹0 additional-spending target.

* Local development environment.
* Docker-based infrastructure simulation.
* Local PostgreSQL database.
* Optional local Ollama inference.
* Free and open-source tooling.
* No paid cloud deployments.
* No billable AWS resource provisioning.
* No paid AI inference APIs.
* No commercial monitoring subscriptions.

The deterministic incident engine must remain functional without Ollama.

Development Roadmap

The project follows a fixed 20-development-day roadmap across four weeks.

Week	Focus
Week 1	Foundation and Monitoring
Week 2	Incident Intelligence
Week 3	AI and Controlled Recovery
Week 4	Dashboard, Testing and Release

The development roadmap includes architecture, monitoring, incident management, intelligence, AI integration, recovery, dashboard development, security testing and final documentation.

See ROADMAP.md for the complete development history.

Author

K Ritvick

GitHub: @KXRMX23

Repository: SentinelOps

⸻

SentinelOps — Observe. Investigate. Respond. Recover.