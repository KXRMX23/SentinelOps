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
import "./App.css";

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      { name: "Overview", icon: LayoutDashboard },
      { name: "Incidents", icon: AlertTriangle, count: "04" },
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
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={23} />
          </div>
          <div>
            <h1>Sentinel<span>Ops</span></h1>
            <p>CLOUD OPERATIONS</p>
          </div>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-icon"><Command size={17} /></div>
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
                    className={`nav-item ${item.name === "Overview" ? "active" : ""}`}
                    onClick={(event) => event.preventDefault()}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.name}</span>
                    {item.count && <small>{item.count}</small>}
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
            <div className="system-bar"><span /></div>
          </div>

          <a href="#" className="nav-item" onClick={(e) => e.preventDefault()}>
            <Settings size={18} /> Settings
          </a>
          <a href="#" className="nav-item" onClick={(e) => e.preventDefault()}>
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
              <div className="eyebrow"><span /> OPERATIONS CENTER</div>
              <h2>Welcome to SentinelOps.</h2>
              <p>Your cloud operations command center is ready.</p>
            </div>
            <div className="welcome-icon"><Shield size={35} /></div>
          </div>

          <div className="foundation-banner">
            <div className="banner-icon"><Cpu size={23} /></div>
            <div>
              <strong>Operations workspace initialized</strong>
              <p>Your monitoring, intelligence and incident response workspace is ready for integration.</p>
            </div>
          </div>

          <div className="section-heading">
            <div>
              <h3>Platform foundation</h3>
              <p>Your operational modules at a glance</p>
            </div>
            <span className="live-label"><span className="online-dot" /> LOCAL INSTANCE</span>
          </div>

          <div className="module-grid">
            <div className="module-card">
              <div className="module-icon blue"><Activity size={21} /></div>
              <span>01 / MONITORING</span>
              <h4>Infrastructure Monitoring</h4>
              <p>Metrics, service health and observability.</p>
              <div className="module-footer">Prometheus · Grafana · Loki</div>
            </div>

            <div className="module-card">
              <div className="module-icon purple"><Bot size={21} /></div>
              <span>02 / INTELLIGENCE</span>
              <h4>AI Incident Intelligence</h4>
              <p>Investigations, anomaly analysis and root-cause hypotheses.</p>
              <div className="module-footer">Local AI · Ollama</div>
            </div>

            <div className="module-card">
              <div className="module-icon orange"><AlertTriangle size={21} /></div>
              <span>03 / RESPONSE</span>
              <h4>Incident Response</h4>
              <p>Incident reporting, approvals and recovery workflows.</p>
              <div className="module-footer">Incident Engine · Audit</div>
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