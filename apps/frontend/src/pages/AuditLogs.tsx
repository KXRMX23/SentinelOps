import { useCallback, useEffect, useState } from "react";
import {
  getAuditLogs,
  type AuditLog,
} from "../services/audit.service";
import "./AuditLogs.css";

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [eventFilter, setEventFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAuditLogs(page, 20, eventFilter);

      setLogs(result.logs);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load audit logs"
      );
    } finally {
      setLoading(false);
    }
  }, [page, eventFilter]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const filteredLogs = logs.filter((log) =>
    `${log.event} ${JSON.stringify(log.details ?? {})}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date: string) =>
    new Date(date).toLocaleString();

  const formatEvent = (event: string) =>
    event.replaceAll("_", " ");

  return (
    <div className="audit-page">
      <div className="audit-header">
        <div>
          <h1>Audit Logs</h1>
          <p>Track and review system activity and security events.</p>
        </div>

        <button
          className="audit-refresh"
          onClick={() => void loadLogs()}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <div className="audit-summary">
        <div className="audit-summary-card">
          <span>Total Events</span>
          <strong>{total}</strong>
        </div>

        <div className="audit-summary-card">
          <span>Current Page</span>
          <strong>{page} / {Math.max(totalPages, 1)}</strong>
        </div>

        <div className="audit-summary-card">
          <span>Events Displayed</span>
          <strong>{filteredLogs.length}</strong>
        </div>
      </div>

      <div className="audit-filters">
        <input
          type="text"
          placeholder="Search events or details..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={eventFilter}
          onChange={(e) => {
            setEventFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All event types</option>
          <option value="RECOVERY_ACTION_APPROVED">
            Recovery Approved
          </option>
          <option value="RECOVERY_ACTION_REJECTED">
            Recovery Rejected
          </option>
        </select>
      </div>

      {loading ? (
        <div className="audit-state">Loading audit logs...</div>
      ) : error ? (
        <div className="audit-state audit-error">{error}</div>
      ) : filteredLogs.length === 0 ? (
        <div className="audit-state">No audit events found.</div>
      ) : (
        <div className="audit-table-wrapper">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Details</th>
                <th>User ID</th>
                <th>Incident ID</th>
                <th>Timestamp</th>
              </tr>
            </thead>

            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td>
                    <span className="audit-event">
                      {formatEvent(log.event)}
                    </span>
                  </td>

                  <td>
                    <pre>
                      {JSON.stringify(log.details ?? {}, null, 2)}
                    </pre>
                  </td>

                  <td>{log.userId ?? "System"}</td>
                  <td>{log.incidentId ?? "—"}</td>
                  <td>{formatDate(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="audit-pagination">
        <button
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => current - 1)}
        >
          Previous
        </button>

        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          disabled={page >= totalPages || loading || totalPages === 0}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}