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
import "./App.css";
import {
  getIncidents,
  getIncidentById,
  type Incident,
} from "./services/incident.service";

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
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] =
  useState<Incident | null>(null);

const [detailLoading, setDetailLoading] = useState(false);
const [detailError, setDetailError] = useState<string | null>(null);
  useEffect(() => {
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
  }, []);
  async function handleIncidentClick(incidentId: string) {
  setDetailLoading(true);
  setDetailError(null);
  setSelectedIncident(null);

  try {
    const incident = await getIncidentById(incidentId);
    setSelectedIncident(incident);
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
  return (
    <div className="app-shell">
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
                  <a
                    href="#"
                    key={item.name}
                    className={`nav-item ${
                      item.name === "Overview" ? "active" : ""
                    }`}
                    onClick={(event) => event.preventDefault()}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.name}</span>
                    {item.name === "Incidents" && (
                      <small>
                        {loading
                          ? "..."
                          : incidents.length.toString().padStart(2, "0")}
                      </small>
                    )}
                  </a>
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

          <div className="profile">
            <div className="avatar">SO</div>
            <div>
              <strong>Sentinel Operator</strong>
              <span>Local Administrator</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>Overview</strong>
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
          <div className="welcome-section">
            <div>
              <div className="eyebrow">
                <span /> OPERATIONS CENTER
              </div>
              <h2>Welcome to SentinelOps.</h2>
              <p>Your cloud operations command center is ready.</p>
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
    <button onClick={() => setDetailError(null)}>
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
        onClick={() => setSelectedIncident(null)}
      >
        Back to Overview
      </button>
    </div>

    <div className="module-card">
      <div className="incident-badges">
        <span className="severity-badge">
          {selectedIncident.severity}
        </span>

        <span className="status-badge">
          {selectedIncident.status.replaceAll("_", " ")}
        </span>
      </div>

      <h2>{selectedIncident.title}</h2>

      <p>
        {selectedIncident.description || "No description available."}
      </p>

      <div className="module-footer">
        Incident ID: {selectedIncident.id}
      </div>

      <p>Source: {selectedIncident.source}</p>

      <p>
        Started:{" "}
        {new Date(selectedIncident.startedAt).toLocaleString()}
      </p>

      <p>
        Resolved:{" "}
        {selectedIncident.resolvedAt
          ? new Date(selectedIncident.resolvedAt).toLocaleString()
          : "Not resolved"}
      </p>

      <p>Associated alerts: {selectedIncident.alerts.length}</p>
    </div>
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
            onClick={() => handleIncidentClick(incident.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleIncidentClick(incident.id);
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
                    {new Date(incident.startedAt).toLocaleString()}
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
              <p>Metrics, service health and observability.</p>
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
        </section>
      </main>
    </div>
  );
}

export default App;