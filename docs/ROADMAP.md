SentinelOps — 20-Day Development Roadmap

Week 1 — Foundation & Monitoring

Day 1 — Architecture & Project Foundation

* Define project vision, requirements, and architecture.
* Create GitHub repository and project folder structure.
* Document architecture, scope, and roadmap.
* Verify development environment and establish zero-cost safeguards.
* Commit and push the project foundation.

Day 2 — Backend & Database Foundation

* Set up TypeScript backend.
* Configure PostgreSQL and Prisma.
* Establish environment configuration and initial database models.

Day 3 — Monitored Application [COMPLETED]

* Build a standalone monitored application using TypeScript and Express.
* Implement the application health endpoint.
* Add structured JSON logging using Pino.
* Integrate Prometheus metrics using @prometheus-io/client.
* Expose HTTP request counters and request-duration histograms.
* Collect Node.js process metrics.
* Verify health endpoint, metrics endpoint, logging, and TypeScript build.
* Commit and push the implementation to GitHub.

Completion:
* Commit: 6a47c35
* Status: Implemented, tested, committed, and pushed.

Day 4 — Monitoring Infrastructure

* Configure Prometheus, Grafana, and Loki.
* Integrate monitoring services through Docker Compose.

Day 5 — Metrics & Alert Ingestion

* Configure Prometheus alert rules.
* Connect monitoring alerts to SentinelOps.

Week 2 — Incident Intelligence

Day 6 — Incident Management Engine

* Implement incident creation and classification.
* Define severity levels and incident lifecycle.

Day 7 — Log Analysis & Correlation

* Collect and analyse application logs.
* Correlate relevant logs with incidents.

Day 8 — Anomaly Detection

* Implement threshold-based detection.
* Compare metrics against baselines.
* Calculate incident scores.

Day 9 — Root-Cause Analysis Engine

* Implement deterministic investigation rules.
* Generate possible root-cause hypotheses.

Day 10 — Incident Intelligence API

* Combine alerts, logs, metrics, and investigation results.
* Expose incident intelligence through backend APIs.

Week 3 — AI & Automated Response

Day 11 — Local AI Integration

* Integrate Ollama for local inference.
* Preserve deterministic operation when AI is unavailable.

Day 12 — AI Incident Analysis

* Generate incident explanations.
* Produce root-cause hypotheses and remediation recommendations.

Day 13 — Recovery Playbooks

* Implement predefined recovery actions.
* Support controlled actions such as restarting a simulated service and checking its health.

Day 14 — Approval & Audit System

* Implement human approval for recovery actions.
* Enforce authorization and safety controls.
* Maintain action history and audit records.

Day 15 — Incident Records & History

* Consolidate incident investigation findings.
* Maintain incident timelines and recovery history.
* Ensure recovery outcomes are recorded and accessible.
* Verify incident history and audit records.

Week 4 — Dashboard, Testing & Release

Day 16 — Frontend Foundation

* Set up the React dashboard.
* Implement authentication and the application layout.

Day 17 — Incident Dashboard

* Display incidents and severity levels.
* Build incident details, metrics, and log views.

Day 18 — End-to-End Integration

* Integrate frontend, backend, monitoring, and incident intelligence.
* Verify the complete incident workflow.

Day 19 — Security & Failure Testing

* Test incident scenarios and permissions.
* Verify approval controls and recovery actions.
* Run CI checks and address issues.

Day 20 — Final Release & Documentation

* Complete final verification.
* Capture project screenshots.
* Finalise architecture documentation and README.
* Clean up GitHub repository.
* Close the project.

⸻

Project Rules

* Exactly 20 development days.
* Strict ₹0 additional spending target.
* No paid cloud deployments, subscriptions, API services, or billable AWS resources.
* Run the platform locally using Docker and local infrastructure.
* Ollama is the optional local AI runtime.
* The deterministic incident engine must work without AI.
* AI must not execute arbitrary commands.
* Recovery actions require human approval.
* Track completed days and never repeat completed work, validations, commits, or pushes.
* Avoid feature creep and follow the agreed roadmap.
* Day 20 marks project closure, not the beginning of additional features.