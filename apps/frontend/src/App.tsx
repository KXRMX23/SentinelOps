import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  ChevronDown,
  CircleHelp,
  Cloud,
  Command,
  Cpu,
  LayoutDashboard,
  LifeBuoy,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";

import { useEffect, useState } from "react";
import {
  getStoredSession,
  logout,
  type AuthSession,
} from "./services/auth.service";
import Login from "./pages/Login";
import "./App.css";

import {
  getIncidents,
  getIncidentById,
  getIncidentIntelligence,
  type Incident,
  type IncidentIntelligence,
} from "./services/incident.service";

import Incidents from "./pages/Incidents";
import Monitoring from "./pages/Monitoring";
import AIAnalysis from "./pages/AIAnalysis";
import Investigations from "./pages/Investigations";
import Analytics from "./pages/Analytics";
import RecoveryActions from "./pages/RecoveryActions";
import Infrastructure from "./pages/Infrastructure";
import AuditLogs from "./pages/AuditLogs";

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      { name: "Overview", icon: LayoutDashboard },
      { name: "Incidents", icon: AlertTriangle },
      { name: "Monitoring", icon: Activity },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { name: "AI Analysis", icon: Bot },
      { name: "Investigations", icon: Search },
      { name: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { name: "Recovery Actions", icon: Zap },
      { name: "Infrastructure", icon: Cloud },
      { name: "Audit Logs", icon: Terminal },
    ],
  },
];

function App() {
  const [session, setSession] = useState<AuthSession | null>(
    () => getStoredSession(),
  );

  const [activePage, setActivePage] = useState("Overview");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedIncident, setSelectedIncident] =
    useState<Incident | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [intelligence, setIntelligence] =
    useState<IncidentIntelligence | null>(null);

  const [intelligenceLoading, setIntelligenceLoading] =
    useState(false);

  const [intelligenceError, setIntelligenceError] =
    useState<string | null>(null);

    useEffect(() => {
  if (!session) {
    setLoading(false);
    return;
  }

  async function loadIncidents() {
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

    void loadIncidents();
  }, [session]);

  async function handleIncidentClick(incidentId: string) {
    setDetailLoading(true);
    setDetailError(null);
    setSelectedIncident(null);

    setIntelligence(null);
    setIntelligenceError(null);
    setIntelligenceLoading(false);

    try {
      const incident = await getIncidentById(incidentId);
      setSelectedIncident(incident);

      setIntelligenceLoading(true);

      try {
        const data = await getIncidentIntelligence(incidentId);
        setIntelligence(data);
      } catch (err) {
        setIntelligenceError(
          err instanceof Error
            ? err.message
            : "Failed to load incident intelligence",
        );
      } finally {
        setIntelligenceLoading(false);
      }
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : "Failed to load incident details",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  function closeIncidentDetails() {
    setSelectedIncident(null);
    setIntelligence(null);
    setIntelligenceError(null);
    setIntelligenceLoading(false);
    setDetailError(null);
  }

  if (!session) {
  return (
    <Login
      onLoginSuccess={() => {
        setSession(getStoredSession());
      }}
    />
  );
}

return (
  <div className="app-shell">
      {/* Sidebar */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h1>
              Sentinel<span>Ops</span>
            </h1>
            <p>CLOUD OPERATIONS</p>
          </div>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-icon">
            <Command size={17} />
          </div>

          <div>
            <strong>Personal Workspace</strong>
            <span>Local Environment</span>
          </div>

          <ChevronDown size={16} />
        </div>

        <nav className="navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-heading">{group.label}</p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    key={item.name}
                    className={`nav-item ${
                      activePage === item.name ? "active" : ""
                    }`}
                    onClick={() => {
                      setActivePage(item.name);
                      closeIncidentDetails();
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} />

                    <span>{item.name}</span>

                    {item.name === "Incidents" && (
                      <small>
                        {loading
                          ? "..."
                          : incidents.length
                              .toString()
                              .padStart(2, "0")}
                      </small>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-card-title">
              <span className="online-dot" />
              All systems operational
            </div>

            <p>Local monitoring environment</p>

            <div className="system-bar">
              <span />
            </div>
          </div>

          <a
            href="#"
            className="nav-item"
            onClick={(event) => event.preventDefault()}
          >
            <Settings size={18} /> Settings
          </a>

          <a
            href="#"
            className="nav-item"
            onClick={(event) => event.preventDefault()}
          >
            <CircleHelp size={18} /> Help & Support
          </a>

          <div className="profile-container">
  <button
    type="button"
    className="profile"
    onClick={() => setProfileMenuOpen((open) => !open)}
    aria-expanded={profileMenuOpen}
    aria-label="Open profile menu"
  >
    <div className="avatar">
      {session.user.name.slice(0, 2).toUpperCase()}
    </div>

    <div>
      <strong>{session.user.name}</strong>
      <span>{session.user.role}</span>
    </div>

    <ChevronDown size={16} />
  </button>

  {profileMenuOpen && (
    <div className="profile-dropdown">
      <div className="profile-dropdown-info">
        <strong>{session.user.email}</strong>
        <span>{session.user.role} ACCOUNT</span>
      </div>

      <button
        type="button"
        className="profile-logout"
        onClick={() => {
          logout();
          setSession(null);
          setProfileMenuOpen(false);
          setActivePage("Overview");
        }}
      >
        Logout
      </button>
    </div>
  )}
</div>
        </div>
      </aside>

      {/* Main panel */}

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <div className="environment-badge">
              <span className="online-dot" />
              LOCAL
            </div>

            <button className="icon-button" aria-label="Search">
              <Search size={18} />
            </button>

            <button className="icon-button" aria-label="Help">
              <LifeBuoy size={18} />
            </button>
          </div>
        </header>

        <section className="page-content">

          {/* Dedicated Incidents Page */}

          {activePage === "Recovery Actions" ? (
            <RecoveryActions />
          ) : activePage === "Incidents" ? (
            <Incidents />
          ) : activePage === "Monitoring" ? (
            <Monitoring />
          ) : activePage === "AI Analysis" ? (
            <AIAnalysis />
          ) : activePage === "Investigations" ? (
            <Investigations />
          ) : activePage === "Analytics" ? (
            <Analytics />
          ) : activePage === "Infrastructure" ? (
            <Infrastructure />
          ) : activePage === "Audit Logs" ? (
            <AuditLogs />
          ) : ( 

            /* Existing Overview - Preserved */

            <>
              <div className="welcome-section">
                <div>
                  <div className="eyebrow">
                    <span /> OPERATIONS CENTER
                  </div>

                  <h2>Welcome to SentinelOps.</h2>

                  <p>
                    Your cloud operations command center is ready.
                  </p>
                </div>

                <div className="welcome-icon">
                  <Shield size={35} />
                </div>
              </div>

              <div className="foundation-banner">
                <div className="banner-icon">
                  <Cpu size={23} />
                </div>

                <div>
                  <strong>Operations workspace initialized</strong>

                  <p>
                    Your monitoring, intelligence and incident response
                    workspace is ready for integration.
                  </p>
                </div>
              </div>

              {detailLoading && (
                <div className="incident-details">
                  <p>Loading incident details...</p>
                </div>
              )}

              {detailError && (
                <div className="incident-details">
                  <p>Unable to load incident: {detailError}</p>

                  <button
                    className="icon-button"
                    onClick={() => setDetailError(null)}
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {selectedIncident && (
                <div className="incident-details">
                  <div className="section-heading">
                    <div>
                      <h3>Incident Details</h3>
                      <p>Full incident information</p>
                    </div>

                    <button
                      className="icon-button"
                      onClick={closeIncidentDetails}
                    >
                      Back To Overview
                    </button>
                  </div>

                  <div className="module-card">
                    <div className="incident-badges">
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

                    <p>
                      {selectedIncident.description ||
                        "No description available."}
                    </p>

                    <div className="module-footer">
                      Incident ID: {selectedIncident.id}
                    </div>

                    <p>Source: {selectedIncident.source}</p>

                    <p>
                      Started:{" "}
                      {new Date(
                        selectedIncident.startedAt,
                      ).toLocaleString()}
                    </p>

                    <p>
                      Resolved:{" "}
                      {selectedIncident.resolvedAt
                        ? new Date(
                            selectedIncident.resolvedAt,
                          ).toLocaleString()
                        : "Not resolved"}
                    </p>

                    <p>
                      Associated alerts: {selectedIncident.alerts.length}
                    </p>
                  </div>

                  {/* Incident Intelligence */}

                  <div className="section-heading">
                    <div>
                      <h3>Incident Intelligence</h3>
                      <p>
                        Investigation, anomalies and operational evidence
                      </p>
                    </div>

                    <span className="live-label">
                      <span className="online-dot" /> INTELLIGENCE
                    </span>
                  </div>

                  {intelligenceLoading && (
                    <div className="module-card">
                      <p>Loading incident intelligence...</p>
                    </div>
                  )}

                  {intelligenceError && (
                    <div className="module-card">
                      <p>
                        Unable to load intelligence: {intelligenceError}
                      </p>
                    </div>
                  )}

                  {intelligence && (
                    <>
                      <div className="module-grid">
                        <div className="module-card">
                          <div className="module-icon purple">
                            <Bot size={21} />
                          </div>

                          <span>INVESTIGATION</span>

                          <h4>
                            {intelligence.intelligence.latestInvestigation
                              ? "Investigation available"
                              : "No investigation available"}
                          </h4>

                          <p>
                            {intelligence.summary.investigationAvailable
                              ? "Root-cause investigation data is available."
                              : "No investigation has been recorded."}
                          </p>
                        </div>

                        <div className="module-card">
                          <div className="module-icon blue">
                            <Activity size={21} />
                          </div>

                          <span>ANOMALIES</span>

                          <h4>
                            {intelligence.summary.anomalyCount ?? 0}
                          </h4>

                          <p>
                            Detected anomalies in the latest snapshot.
                          </p>
                        </div>

                        <div className="module-card">
                          <div className="module-icon orange">
                            <Terminal size={21} />
                          </div>

                          <span>LOG CORRELATION</span>

                          <h4>
                            {intelligence.summary.relevantLogCount ?? 0}
                          </h4>

                          <p>Relevant correlated log entries.</p>
                        </div>

                        <div className="module-card">
                          <div className="module-icon blue">
                            <ShieldCheck size={21} />
                          </div>

                          <span>RECOVERY ACTIONS</span>

                          <h4>
                            {intelligence.summary.recoveryActionCount}
                          </h4>

                          <p>Recorded recovery actions.</p>
                        </div>
                      </div>

                      <div className="module-card">
                        <h4>Root Cause Investigation</h4>

                        {intelligence.intelligence.latestInvestigation ? (
                          <>
                            <p>
                              {intelligence.intelligence.latestInvestigation.summary}
                            </p>

                            <p>
                              <strong>Root cause:</strong>{" "}
                              {intelligence.intelligence.latestInvestigation.rootCause ||
                                "Not established"}
                            </p>

                            <p>
                              <strong>Confidence score:</strong>{" "}
                              {intelligence.intelligence.latestInvestigation.confidenceScore ??
                                "Unavailable"}
                            </p>

                            <p>
                              <strong>Recommendations</strong>
                            </p>

                            {intelligence.intelligence.latestInvestigation.recommendations.length > 0 ? (
                              <ul>
                                {intelligence.intelligence.latestInvestigation.recommendations.map(
                                  (recommendation, index) => (
                                    <li key={index}>
                                      {recommendation}
                                    </li>
                                  ),
                                )}
                              </ul>
                            ) : (
                              <p>No recommendations recorded.</p>
                            )}
                          </>
                        ) : (
                          <p>No investigation data available.</p>
                        )}
                      </div>

                      <div className="module-card">
                        <h4>Anomaly Detection Checks</h4>

                        {intelligence.intelligence.anomalySnapshot?.data?.checks
                          .length ? (
                          intelligence.intelligence.anomalySnapshot.data.checks.map(
                            (check, index) => (
                              <p key={`${check.metric}-${index}`}>
                                <strong>{check.metric}:</strong>{" "}
                                {check.status.replace(/_/g, " ")}
                              </p>
                            ),
                          )
                        ) : (
                          <p>No anomaly checks available.</p>
                        )}
                      </div>

                      <div className="module-card">
                        <h4>Log Correlation</h4>

                        {intelligence.intelligence.logCorrelation ? (
                          <>
                            <p>
                              Time window:{" "}
                              {intelligence.intelligence.logCorrelation.windowMinutes}{" "}
                              minutes
                            </p>

                            <p>
                              Total logs retrieved:{" "}
                              {intelligence.intelligence.logCorrelation.totalLogsRetrieved}
                            </p>

                            <p>
                              Relevant logs:{" "}
                              {intelligence.intelligence.logCorrelation.relevantLogs}
                            </p>
                          </>
                        ) : (
                          <p>No log correlation data available.</p>
                        )}
                      </div>

                      <div className="module-card">
                        <h4>Recovery Actions</h4>

                        {intelligence.intelligence.recoveryActions.length > 0 ? (
                          intelligence.intelligence.recoveryActions.map(
                            (action) => (
                              <div key={action.id}>
                                <p>
                                  <strong>{action.actionType}</strong>
                                </p>

                                <p>{action.description}</p>

                                <p>
                                  Status:{" "}
                                  {action.status.replace(/_/g, " ")}
                                </p>

                                <div className="module-footer">
                                  Action ID: {action.id}
                                </div>
                              </div>
                            ),
                          )
                        ) : (
                          <p>No recovery actions recorded.</p>
                        )}
                      </div>

                      <div className="module-card">
                        <h4>Audit History</h4>

                        {intelligence.intelligence.auditHistory.length > 0 ? (
                          intelligence.intelligence.auditHistory.map(
                            (event) => (
                              <div key={event.id}>
                                <p>
                                  <strong>
                                    {event.event.replace(/_/g, " ")}
                                  </strong>
                                </p>

                                <p>
                                  {new Date(
                                    event.createdAt,
                                  ).toLocaleString()}
                                </p>
                              </div>
                            ),
                          )
                        ) : (
                          <p>No audit events recorded.</p>
                        )}
                      </div>

                      <div className="module-card">
                        <h4>Intelligence Summary</h4>

                        <p>
                          Generated:{" "}
                          {new Date(
                            intelligence.generatedAt,
                          ).toLocaleString()}
                        </p>

                        <p>
                          Alerts: {intelligence.summary.alertCount}
                        </p>

                        <p>
                          Audit events:{" "}
                          {intelligence.summary.auditEventCount}
                        </p>

                        {intelligence.limitations.length > 0 && (
                          <>
                            <p>
                              <strong>Limitations</strong>
                            </p>

                            <ul>
                              {intelligence.limitations.map(
                                (limitation, index) => (
                                  <li key={index}>{limitation}</li>
                                ),
                              )}
                            </ul>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Recent Incidents */}

              <div className="section-heading">
                <div>
                  <h3>Recent Incidents</h3>
                  <p>Live data from the SentinelOps backend</p>
                </div>

                <span className="live-label">
                  <span className="online-dot" /> LIVE DATA
                </span>
              </div>

              <div className="module-grid">
                {loading && <p>Loading incidents...</p>}

                {error && (
                  <p>Unable to load incidents: {error}</p>
                )}

                {!loading && !error && incidents.length === 0 && (
                  <p>No incidents found.</p>
                )}

                {!loading &&
                  !error &&
                  incidents.slice(0, 5).map((incident) => (
                    <div
                      className="module-card incident-card"
                      key={incident.id}
                      onClick={() => {
                        void handleIncidentClick(incident.id);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" ||
                          event.key === " "
                        ) {
                          event.preventDefault();
                          void handleIncidentClick(incident.id);
                        }
                      }}
                    >
                      <div className="incident-badges">
                        <span
                          className={`severity-badge severity-${incident.severity.toLowerCase()}`}
                        >
                          {incident.severity}
                        </span>

                        <span
                          className={`status-badge status-${incident.status
                            .toLowerCase()
                            .replace(/_/g, "-")}`}
                        >
                          {incident.status.replace(/_/g, " ")}
                        </span>
                      </div>

                      <h4>{incident.title}</h4>

                      <p>
                        {incident.description ||
                          "No description available."}
                      </p>

                      <div className="module-footer">
                        Started:{" "}
                        {new Date(
                          incident.startedAt,
                        ).toLocaleString()}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Platform Foundation */}

              <div className="section-heading">
                <div>
                  <h3>Platform foundation</h3>
                  <p>Your operational modules at a glance</p>
                </div>

                <span className="live-label">
                  <span className="online-dot" /> LOCAL INSTANCE
                </span>
              </div>

              <div className="module-grid">
                <div className="module-card">
                  <div className="module-icon blue">
                    <Activity size={21} />
                  </div>

                  <span>01 / MONITORING</span>

                  <h4>Infrastructure Monitoring</h4>

                  <p>
                    Metrics, service health and observability.
                  </p>

                  <div className="module-footer">
                    Prometheus · Grafana · Loki
                  </div>
                </div>

                <div className="module-card">
                  <div className="module-icon purple">
                    <Bot size={21} />
                  </div>

                  <span>02 / INTELLIGENCE</span>

                  <h4>AI Incident Intelligence</h4>

                  <p>
                    Investigations, anomaly analysis and root-cause
                    hypotheses.
                  </p>

                  <div className="module-footer">
                    Local AI · Ollama
                  </div>
                </div>

                <div className="module-card">
                  <div className="module-icon orange">
                    <AlertTriangle size={21} />
                  </div>

                  <span>03 / RESPONSE</span>

                  <h4>Incident Response</h4>

                  <p>
                    Incident reporting, approvals and recovery workflows.
                  </p>

                  <div className="module-footer">
                    Incident Engine · Audit
                  </div>
                </div>
              </div>

              <div className="footer-note">
                <span>SentinelOps</span>
                <span>Local-first cloud operations platform</span>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;