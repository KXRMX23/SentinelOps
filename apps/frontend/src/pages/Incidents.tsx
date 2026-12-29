import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Clock3,
  RefreshCw,
  Search,
  ShieldAlert,
  CheckCircle2,
  X,
  Trash2,
  ChevronRight,
} from "lucide-react";

import {
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  type Incident,
  type IncidentStatus,
} from "../services/incident.service";

import "./Incidents.css";

const STATUS_TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  OPEN: ["INVESTIGATING", "CLOSED"],
  INVESTIGATING: [
    "AWAITING_APPROVAL",
    "RESOLVING",
    "RESOLVED",
    "CLOSED",
  ],
  AWAITING_APPROVAL: ["INVESTIGATING", "RESOLVING", "CLOSED"],
  RESOLVING: ["INVESTIGATING", "RESOLVED", "CLOSED"],
  RESOLVED: ["CLOSED"],
  CLOSED: [],
};

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncident, setSelectedIncident] =
    useState<Incident | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  async function loadIncidents() {
    setLoading(true);
    setError(null);

    try {
      const data = await getIncidents();
      setIncidents(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load incidents",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadIncidents();
  }, []);

  async function handleSelectIncident(incidentId: string) {
    setDetailLoading(true);
    setActionError(null);

    try {
      const data = await getIncidentById(incidentId);
      setSelectedIncident(data);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to load incident details",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleStatusUpdate(nextStatus: IncidentStatus) {
    if (!selectedIncident) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const updated = await updateIncident(selectedIncident.id, {
        status: nextStatus,
      });

      const mergedIncident = {
        ...selectedIncident,
        ...updated,
        alerts: selectedIncident.alerts,
      };

      setSelectedIncident(mergedIncident);

      setIncidents((current) =>
        current.map((incident) =>
          incident.id === updated.id
            ? { ...incident, ...updated }
            : incident,
        ),
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to update incident",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDeleteIncident() {
    if (!selectedIncident) return;

    const confirmed = window.confirm(
      `Delete incident "${selectedIncident.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setActionLoading(true);
    setActionError(null);

    try {
      await deleteIncident(selectedIncident.id);

      setIncidents((current) =>
        current.filter(
          (incident) => incident.id !== selectedIncident.id,
        ),
      );

      setSelectedIncident(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to delete incident",
      );
    } finally {
      setActionLoading(false);
    }
  }

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.title.toLowerCase().includes(search.toLowerCase()) ||
        (incident.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesSeverity =
        severityFilter === "ALL" ||
        incident.severity === severityFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        incident.status === statusFilter;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [incidents, search, severityFilter, statusFilter]);

  const activeCount = incidents.filter(
    (incident) =>
      incident.status !== "RESOLVED" &&
      incident.status !== "CLOSED",
  ).length;

  const criticalCount = incidents.filter(
    (incident) =>
      incident.severity === "CRITICAL" &&
      incident.status !== "RESOLVED" &&
      incident.status !== "CLOSED",
  ).length;

  const resolvedCount = incidents.filter(
    (incident) =>
      incident.status === "RESOLVED" ||
      incident.status === "CLOSED",
  ).length;

  return (
    <div className="incidents-page">
      <div className="incidents-header">
        <div>
          <div className="incidents-eyebrow">
            <span />
            INCIDENT MANAGEMENT
          </div>

          <h2>Incidents</h2>

          <p>
            Monitor, investigate and manage operational incidents.
          </p>
        </div>

        <button
          className="incidents-refresh"
          type="button"
          onClick={() => void loadIncidents()}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="incident-stats">
        <div className="incident-stat-card">
          <div className="incident-stat-icon blue">
            <AlertTriangle size={20} />
          </div>
          <span>TOTAL INCIDENTS</span>
          <h3>{incidents.length}</h3>
          <p>All recorded incidents</p>
        </div>

        <div className="incident-stat-card">
          <div className="incident-stat-icon orange">
            <Clock3 size={20} />
          </div>
          <span>ACTIVE INCIDENTS</span>
          <h3>{activeCount}</h3>
          <p>Awaiting resolution</p>
        </div>

        <div className="incident-stat-card">
          <div className="incident-stat-icon red">
            <ShieldAlert size={20} />
          </div>
          <span>CRITICAL ACTIVE</span>
          <h3>{criticalCount}</h3>
          <p>Require priority attention</p>
        </div>

        <div className="incident-stat-card">
          <div className="incident-stat-icon green">
            <CheckCircle2 size={20} />
          </div>
          <span>RESOLVED</span>
          <h3>{resolvedCount}</h3>
          <p>Resolved or closed</p>
        </div>
      </div>

      <div className="incidents-toolbar">
        <div className="incidents-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search incidents..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={severityFilter}
          onChange={(event) => setSeverityFilter(event.target.value)}
          aria-label="Filter by severity"
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="INVESTIGATING">Investigating</option>
          <option value="AWAITING_APPROVAL">Awaiting Approval</option>
          <option value="RESOLVING">Resolving</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {error && (
        <div className="incidents-message error">
          {error}
          <button type="button" onClick={() => void loadIncidents()}>
            Retry
          </button>
        </div>
      )}

      <div className="incidents-workspace">
        <div className="incidents-table-card">
          <div className="incidents-table-heading">
            <div>
              <h3>Incident Registry</h3>
              <p>
                Showing {filteredIncidents.length} of {incidents.length} incidents
              </p>
            </div>

            <span className="incidents-live-indicator">
              <span />
              BACKEND DATA
            </span>
          </div>

          {loading ? (
            <div className="incidents-empty">
              Loading incidents...
            </div>
          ) : !error && filteredIncidents.length === 0 ? (
            <div className="incidents-empty">
              No matching incidents found.
            </div>
          ) : (
            <div className="incidents-table-scroll">
              <table className="incidents-table">
                <thead>
                  <tr>
                    <th>INCIDENT</th>
                    <th>SEVERITY</th>
                    <th>STATUS</th>
                    <th>SOURCE</th>
                    <th>CREATED</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {filteredIncidents.map((incident) => (
                    <tr
                      key={incident.id}
                      className={
                        selectedIncident?.id === incident.id
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        void handleSelectIncident(incident.id)
                      }
                    >
                      <td>
                        <strong>{incident.title}</strong>
                        <span className="incident-row-id">
                          {incident.id}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`severity-badge severity-${incident.severity.toLowerCase()}`}
                        >
                          {incident.severity}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge status-${incident.status
                            .toLowerCase()
                            .replace(/_/g, "-")}`}
                        >
                          {incident.status.replace(/_/g, " ")}
                        </span>
                      </td>

                      <td>{incident.source}</td>

                      <td>{formatDate(incident.createdAt)}</td>

                      <td>
                        <ChevronRight size={16} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedIncident && (
          <aside className="incident-detail-panel">
            <div className="incident-detail-heading">
              <div>
                <span>INCIDENT DETAILS</span>
                <h3>Overview</h3>
              </div>

              <button
                type="button"
                className="incident-close"
                onClick={() => {
                  setSelectedIncident(null);
                  setActionError(null);
                }}
                aria-label="Close incident details"
              >
                <X size={18} />
              </button>
            </div>

            {detailLoading ? (
              <p>Loading incident details...</p>
            ) : (
              <>
                <div className="incident-detail-badges">
                  <span
                    className={`severity-badge severity-${selectedIncident.severity.toLowerCase()}`}
                  >
                    {selectedIncident.severity}
                  </span>

                  <span
                    className={`status-badge status-${selectedIncident.status
                      .toLowerCase()
                      .replace(/_/g, "-")}`}
                  >
                    {selectedIncident.status.replace(/_/g, " ")}
                  </span>
                </div>

                <h2>{selectedIncident.title}</h2>

                <p className="incident-detail-description">
                  {selectedIncident.description ||
                    "No description available."}
                </p>

                <div className="incident-detail-meta">
                  <div>
                    <span>INCIDENT ID</span>
                    <p>{selectedIncident.id}</p>
                  </div>

                  <div>
                    <span>SOURCE</span>
                    <p>{selectedIncident.source}</p>
                  </div>

                  <div>
                    <span>STARTED</span>
                    <p>{formatDate(selectedIncident.startedAt)}</p>
                  </div>

                  <div>
                    <span>ASSOCIATED ALERTS</span>
                    <p>{selectedIncident.alerts?.length ?? 0}</p>
                  </div>
                </div>

                <div className="incident-status-control">
                  <label htmlFor="incident-status">
                    UPDATE INCIDENT STATUS
                  </label>

                  <select
                    id="incident-status"
                    value=""
                    disabled={
                      actionLoading ||
                      STATUS_TRANSITIONS[selectedIncident.status].length === 0
                    }
                    onChange={(event) => {
                      if (event.target.value) {
                        void handleStatusUpdate(
                          event.target.value as IncidentStatus,
                        );
                      }
                    }}
                  >
                    <option value="" disabled>
                      {STATUS_TRANSITIONS[selectedIncident.status].length === 0
                        ? "No further transitions"
                        : "Select next status"}
                    </option>

                    {STATUS_TRANSITIONS[selectedIncident.status].map(
                      (status) => (
                        <option key={status} value={status}>
                          {status.replace(/_/g, " ")}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                {actionLoading && (
                  <p className="incident-action-loading">
                    Processing action...
                  </p>
                )}

                {actionError && (
                  <div className="incidents-message error">
                    {actionError}
                  </div>
                )}

                <button
                  type="button"
                  className="incident-delete-button"
                  disabled={actionLoading}
                  onClick={() => void handleDeleteIncident()}
                >
                  <Trash2 size={16} />
                  Delete Incident
                </button>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default Incidents;