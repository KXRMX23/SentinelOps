# SentinelOps — System Architecture

## 1. Project Overview

SentinelOps is an AI-powered Cloud Operations and
Incident Response Platform designed to monitor
application infrastructure, detect operational
failures, investigate incidents, and recommend
controlled recovery actions.

The platform combines deterministic monitoring
and investigation logic with optional local LLM
capabilities.

## 2. Architectural Principles

- Local-first and zero-cost execution.
- Modular and maintainable architecture.
- Deterministic incident detection.
- AI-assisted investigation, not AI-controlled execution.
- Human approval before recovery actions.
- Complete auditability of operational actions.
- Graceful operation without an available LLM.

## 3. High-Level Architecture

The system consists of the following components:

### Frontend
- React-based operations dashboard.
- Authentication and authorization.
- Incident monitoring and management.
- Metrics and log visualization.
- Investigation results and recommendations.
- Recovery approval interface.
- Incident reporting.

### Backend
- TypeScript and Node.js.
- REST API.
- Authentication and RBAC.
- Incident lifecycle management.
- Integration between monitoring and intelligence services.
- Approval and audit management.

### Monitored Application
- Simulated production application.
- Health-check endpoints.
- Structured application logging.
- Application metrics.
- Controlled failure scenarios.

### Incident Engine
- Alert ingestion.
- Incident classification.
- Severity calculation.
- Metrics and log correlation.
- Anomaly detection.
- Deterministic root-cause investigation.
- Remediation recommendations.

### Monitoring Infrastructure
- Prometheus for metrics collection.
- Grafana for dashboards and visualization.
- Loki for centralized log aggregation.

### Local AI Layer
- Ollama for local LLM inference.
- Contextual log interpretation.
- Incident explanations.
- Root-cause hypotheses.
- Remediation recommendations.

### Recovery Engine
- Predefined recovery playbooks.
- Human approval requirements.
- Controlled recovery execution.
- Post-action health verification.
- Execution history and audit records.

### Database
- PostgreSQL for persistent application data.
- Prisma ORM for database access.

## 4. Incident Lifecycle

The primary operational workflow is:

1. Monitor application health and metrics.
2. Detect failures and threshold breaches.
3. Ingest monitoring alerts.
4. Create and classify incidents.
5. Correlate relevant logs and metrics.
6. Investigate potential root causes.
7. Generate explanations and recommendations.
8. Request human approval for recovery.
9. Execute an approved recovery playbook.
10. Verify application health.
11. Record execution results.
12. Generate an incident report.

## 5. AI Execution Strategy

SentinelOps uses a hybrid intelligence model.

### Deterministic Engine
Responsible for:
- Threshold-based detection.
- Incident severity scoring.
- Known failure identification.
- Rule-based root-cause hypotheses.
- Recovery eligibility checks.

### Local LLM
Responsible for:
- Contextual log interpretation.
- Incident explanations.
- Investigation summaries.
- Remediation suggestions.

The platform must remain operational when
the local AI model is unavailable.

AI-generated recommendations must never
directly execute arbitrary system commands.

## 6. Recovery and Security Architecture

All recovery operations must follow controlled
execution procedures.

Security requirements:

- Role-based access control.
- Explicit human approval.
- Predefined recovery playbooks.
- Restricted action execution.
- Input validation.
- Execution timeouts and safeguards.
- Audit logging.
- Post-execution health verification.

No unrestricted shell execution by the LLM.

## 7. Local Deployment Architecture

SentinelOps runs as a local production-style simulation. Its application services and monitoring infrastructure are started independently.

## Docker Compose Infrastructure

The Docker Compose configuration at infrastructure/docker/docker-compose.yml orchestrates:

* Monitored application.
* Prometheus for metrics collection.
* Grafana for monitoring dashboards.
* Loki for centralized log aggregation.
* Grafana Alloy for telemetry collection.

## Separately Managed Components

The following components run outside the monitoring Docker Compose stack:

* SentinelOps backend (Node.js and Express).
* SentinelOps frontend (React and Vite).
* PostgreSQL database.
* Ollama (optional local AI runtime).

The incident engine is implemented as backend functionality rather than a separate deployed service.

Terraform and local infrastructure simulation are part of the project’s infrastructure tooling where applicable.

No paid cloud infrastructure or billable AWS resources are provisioned.

## 8. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Containers | Docker |
| Orchestration | Docker Compose |
| Metrics | Prometheus |
| Dashboards | Grafana |
| Logs | Loki |
| Local AI | Ollama |
| Infrastructure | Terraform |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |

## 9. Architectural Boundaries

SentinelOps is a local production-style simulation.

It will not include:
- Paid cloud deployments.
- Real AWS infrastructure provisioning.
- Paid AI inference APIs.
- Unrestricted autonomous remediation.
- Unnecessary microservice complexity.

## 10. Final Architecture Goal

Deliver a complete incident-response platform
capable of detecting operational failures,
investigating potential causes, explaining
incidents, recommending recovery actions,
obtaining human approval, executing controlled
playbooks, and generating auditable reports.