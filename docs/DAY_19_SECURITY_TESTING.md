# Day 19 — Security and Failure Testing

## Objective

Validate SentinelOps authentication, authorization, input validation, audit persistence, service health, monitoring, logging, and production build integrity.

## 1. Environment Security

| Check | Result |
|---|---|
| Backend `.env` is ignored by Git | PASS |
| No currently tracked environment files matching `*env` | PASS |
| Git working tree clean before and after testing | PASS |

Note: The commit above records the repository state during Day 19 testing. Subsequent frontend and audit-log implementation commits were completed separately.

## 2. Authentication and Authorization

| Test | Expected result | Observed result |
|---|---|---|
| Protected endpoint without token | HTTP 401 | PASS |
| Protected endpoint with OPERATOR token | HTTP 200 | PASS |
| Protected endpoint with VIEWER token | HTTP 403 | PASS |
| Protected endpoint with malformed JWT | HTTP 401 | PASS |

A temporary VIEWER account was used to verify role-based access restrictions.

## 3. Recovery Decision Validation

| Test | Expected result | Observed result |
|---|---|---|
| Invalid decision value | HTTP 400 | PASS |
| Invalid decision checked using a non-existent action ID | Validation error returned before database lookup | PASS |

No recovery approval, rejection, or playbook execution was performed during these Day 19 tests.

## 4. Recovery Audit Verification

The recovery decision controller creates audit records inside the same Prisma transaction as the recovery action update.

Verified audit event types in PostgreSQL:

- `RECOVERY_ACTION_APPROVED`
- `RECOVERY_ACTION_REJECTED`

The AuditLog model stores event details, timestamp, optional user ID, and optional incident ID.

Both event types were visible in the PostgreSQL AuditLog table through pgAdmin. These were existing records from earlier project work.

The application currently has no dedicated audit retrieval API endpoint. Database verification was therefore performed directly through pgAdmin.

### Subsequent Implementation

After Day 19 testing, a dedicated authenticated Audit Logs API was implemented.

The endpoint `GET /api/audit-logs` supports pagination and event filtering. The Audit Logs dashboard displays persisted audit records using the authenticated API.

## 5. Database Failure and Recovery

| Test | Expected result | Observed result |
|---|---|---|
| PostgreSQL stopped | Backend database health returns HTTP 503 | PASS |
| PostgreSQL restarted | Database health returns healthy/connected | PASS |

The backend correctly reported database disconnection and recovered after PostgreSQL was restarted.

## 6. Monitoring Failure and Recovery

### Prometheus

- Verified Prometheus targets were initially UP.
- Stopped the monitored application.
- Verified its Prometheus target became DOWN.
- Restarted the monitored application and verified recovery.

### Loki and Alloy

- Inspected Alloy log forwarding activity.
- Queried Loki and received a successful stream response.
- Verified fresh monitored application logs, including application startup and successful health requests, were available in Loki.

Some historical log batches were rejected by Loki because their timestamps were outside its accepted ingestion window. Fresh log ingestion was independently verified.

## 7. Service Health

| Endpoint | Result |
|---|---|
| Backend `/health` | Healthy |
| Backend `/health/db` | Healthy and connected after database recovery |
| Monitored application `/health` | Healthy |

## 8. Production Build Validation

| Component | Command | Result |
|---|---|---|
| Backend | `npm run build --prefix .\apps\backend` | PASS |
| Frontend | `npm run build --prefix .\apps\frontend` | PASS |

Frontend production build successfully transformed 2,244 modules.

## 9. Git Integrity

- Working tree was clean before and after testing.
- Latest commit remained `b7e978f` — `Complete Day 18 - End-To-End Integration`.
- No application source-code changes were introduced during Day 19 testing.

## 10. Known Limitations


- The monitored application container has no Docker healthcheck configured.
- Historical Loki batches outside its accepted timestamp window can be rejected.
- Current environment-file checks do not constitute a full Git history secret scan.

## Final Assessment

Day 19 security and failure testing completed for the checks documented above.

Authentication, authorization, validation, database recovery, monitoring failure detection, fresh log ingestion, audit persistence, service health, and production builds were verified.

No new recovery decisions or recovery playbook executions were performed during this testing phase.
