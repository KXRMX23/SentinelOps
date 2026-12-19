SentinelOps

AI-Powered Cloud Operations & Incident Response Platform

SentinelOps is a production-style, locally simulated cloud operations and incident response platform designed to monitor application infrastructure, detect operational failures, investigate incidents, identify potential root causes, and recommend controlled recovery actions.

The platform combines infrastructure monitoring, automated incident detection, centralized logging, rule-based analysis, and local AI-assisted investigation into a unified operations workflow.

Project Vision

Build an intelligent incident response platform capable of:

* Monitoring application health and infrastructure metrics.
* Detecting operational failures automatically.
* Generating incidents from monitoring alerts.
* Correlating logs and metrics for investigation.
* Identifying potential root causes.
* Generating contextual AI-assisted explanations.
* Recommending predefined recovery playbooks.
* Executing approved recovery actions safely.
* Maintaining a complete audit trail.
* Generating incident reports.

Technology Stack

Component	Technology
Backend	Node.js, TypeScript, Express.js
Frontend	React, TypeScript
Database	PostgreSQL
ORM	Prisma
Containers	Docker
Orchestration	Docker Compose
Metrics Monitoring	Prometheus
Dashboards	Grafana
Centralized Logging	Loki
Local AI	Ollama
Infrastructure as Code	Terraform
CI/CD	GitHub Actions
Version Control	Git, GitHub

System Architecture

SentinelOps follows a modular architecture consisting of:

1. Monitoring Layer – Collects application metrics and operational health information.
2. Incident Detection Layer – Processes monitoring alerts and creates incidents.
3. Investigation Engine – Correlates logs, metrics, and incident information.
4. AI Analysis Layer – Uses local AI to generate contextual explanations and root-cause hypotheses.
5. Recovery Engine – Recommends predefined recovery playbooks and executes approved actions.
6. Dashboard Layer – Provides operational visibility and incident management.
7. Audit Layer – Records investigation and recovery activities.

Repository Structure

SentinelOps/
├── .github/
│   └── workflows/
├── apps/
│   ├── backend/
│   └── frontend/
├── architecture/
├── docs/
├── infrastructure/
│   ├── docker/
│   └── terraform/
├── monitoring/
│   ├── grafana/
│   ├── loki/
│   └── prometheus/
├── packages/
│   └── shared/
├── scripts/
├── services/
│   ├── incident-engine/
│   └── monitored-app/
├── tests/
└── README.md

Security & Safety

SentinelOps follows a controlled incident response approach:

* Role-based access control (RBAC).
* Input validation and secure API handling.
* Restricted recovery operations.
* Explicit human approval before recovery execution.
* Predefined recovery playbooks.
* No unrestricted AI command execution.
* Complete audit logging.
* Post-recovery service health verification.

Zero-Cost Development Strategy

This project is designed to operate entirely within a local development environment.

* No paid cloud deployments.
* No real AWS infrastructure provisioning.
* No paid AI inference APIs.
* Local Docker-based infrastructure simulation.
* Ollama for local AI inference.
* Local monitoring and observability stack.

Target development cost: ₹0.

Development Roadmap

The project follows a fixed 20-development-day roadmap across four weeks.

Week	Focus
Week 1	Foundation & Monitoring
Week 2	Incident Detection & Investigation
Week 3	AI Analysis & Controlled Recovery
Week 4	Dashboard, Testing & Finalization

Day 20 is reserved for final verification, documentation, GitHub cleanup, and project closure.

Project Status

Current Stage: Initial Project Foundation

The repository structure and initial project documentation are being established.

Further development will follow the finalized project scope and 20-day roadmap.

Author

K Ritvick

GitHub: https://github.com/KXRMX23

⸻

SentinelOps — Observe. Investigate. Respond. Recover.