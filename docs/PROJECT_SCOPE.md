SentinelOps — Project Scope

1. Project Overview

SentinelOps is an AI-powered Cloud Operations and Incident Response Platform designed to monitor application infrastructure, detect operational incidents, investigate potential root causes, recommend recovery actions, and generate incident reports.

The platform simulates production-style Site Reliability Engineering (SRE) and DevOps operations in a completely local development environment.

2. Project Objectives

The primary objectives are:

* Build an integrated infrastructure monitoring platform.
* Detect application failures and operational anomalies.
* Automatically create and classify incidents.
* Correlate application metrics, alerts, and logs.
* Investigate potential root causes.
* Integrate optional local AI for contextual analysis.
* Recommend controlled recovery actions.
* Require human approval before executing recovery operations.
* Maintain a complete audit trail.
* Present incident investigation findings and recovery outcomes through the dashboard.

3. Functional Requirements

3.1 Monitoring

* Monitor application health.
* Collect application metrics.
* Aggregate structured application logs.
* Configure alerting rules.
* Ingest monitoring alerts.

3.2 Incident Management

* Automatically create incidents from alerts.
* Classify incidents by severity.
* Maintain incident lifecycle states.
* Store incident history.
* Provide incident management APIs.

3.3 Incident Intelligence

* Correlate metrics and logs.
* Detect threshold breaches.
* Perform baseline comparisons.
* Calculate incident severity scores.
* Generate deterministic root-cause hypotheses.
* Provide investigation results through APIs.

3.4 AI Integration

* Integrate Ollama for local inference.
* Analyze relevant application logs.
* Generate incident explanations.
* Suggest potential root causes.
* Recommend remediation strategies.
* Maintain deterministic fallback functionality.

3.5 Recovery Management

* Implement predefined recovery playbooks.
* Simulate controlled service recovery.
* Require authorized human approval.
* Validate recovery requests.
* Verify service health after execution.
* Record action outcomes.

3.6 Incident Records and History

* Maintain incident timelines.
* Record investigation findings.
* Document recovery actions.
* Summarize incident resolution.
* Preserve incident and recovery history.

3.7 Dashboard

* Provide authentication and role-based access.
* Display active and historical incidents.
* Show severity classifications.
* Visualize application metrics.
* Display relevant logs.
* Present investigation results.
* Support recovery approval workflows.
* Display incident history and recovery outcomes.

4. Non-Functional Requirements

* Modular and maintainable architecture.
* Type-safe application development.
* Secure authentication and authorization.
* Reliable incident detection.
* Graceful degradation when AI is unavailable.
* Controlled recovery execution.
* Complete operational auditability.
* Containerized local deployment.
* Automated testing and CI validation.
* Zero-cost development environment.

5. Technology Boundaries

Area	Technology
Frontend	React, TypeScript
Backend	Node.js, Express, TypeScript
Database	PostgreSQL
ORM	Prisma
Containers	Docker
Orchestration	Docker Compose
Metrics	Prometheus
Visualization	Grafana
Logging	Loki
Local AI	Ollama

Version Control	Git, GitHub
CI/CD	GitHub Actions

6. Project Deliverables

By the end of the 20-day development roadmap, SentinelOps must deliver:

1. A functional local monitoring environment.
2. A monitored sample application.
3. An operational incident management engine.
4. Metrics and log correlation.
5. Deterministic anomaly detection and investigation.
6. Local AI-assisted incident analysis.
7. Controlled recovery playbooks.
8. Human approval and audit mechanisms.
9. An integrated React dashboard.
10. Automated tests and CI workflows.
11. Complete technical documentation.

7. Explicitly Out of Scope

The following are excluded from this project:

* Paid cloud deployments.
* Real AWS resource provisioning.
* Paid AI inference APIs.
* Commercial monitoring subscriptions.
* Unrestricted autonomous remediation.
* Arbitrary shell command execution by AI.
* Unnecessary microservice expansion.
* Features unrelated to the finalized incident-response workflow.

Any additional feature must not compromise the 20-day delivery plan.

8. Zero-Budget Constraints

SentinelOps must operate within a strict ₹0 spending target.

Rules:

* Run the platform locally.
* Use Docker and Docker Compose.
* Use local PostgreSQL.
* Use Ollama for optional local AI inference.
* Use free and open-source tooling.
* Do not provision billable AWS resources.
* Do not subscribe to paid APIs or services.
* Do not introduce paid infrastructure dependencies.

The deterministic incident engine must remain functional without Ollama.

9. Security Requirements

* Implement role-based access control.
* Validate all incoming requests.
* Restrict recovery operations.
* Require explicit human approval.
* Use predefined recovery playbooks.
* Prevent unrestricted AI command execution.
* Maintain an audit trail.
* Verify service health after recovery.

10. Success Criteria

SentinelOps will be considered successful when:

* Application failures can be detected automatically.
* Alerts can create incidents.
* Incidents can be classified and investigated.
* Relevant logs and metrics can be correlated.
* Root-cause hypotheses can be generated.
* Local AI can provide contextual explanations.
* The platform works without AI availability.
* Recovery recommendations require human approval.
* Approved recovery playbooks execute safely.
* Execution results are recorded.
* Incident history and recovery outcomes can be reviewed.
* The dashboard integrates the complete workflow.
* Testing and documentation are completed.

11. Project Completion

The project follows a fixed 20-development-day roadmap.

Day 20 represents final verification, documentation, GitHub cleanup, and project closure.

No additional feature development will be introduced after the finalized scope is completed.