import { useEffect, useMemo, useState } from "react";
import {
  getInvestigations,
  type Investigation,
} from "../services/investigation.service.ts";
import {
  Search,
  RefreshCw,
  BrainCircuit,
  ClipboardList,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import "./Investigations.css";

type SeverityFilter = "ALL" | "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export default function Investigations() {
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] =
    useState<SeverityFilter>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  async function loadInvestigations(isRefresh = false) {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getInvestigations();
      setInvestigations(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load investigations.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadInvestigations();
  }, []);

  const filteredInvestigations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return investigations.filter((item) => {
      const matchesSeverity =
        severityFilter === "ALL" ||
        item.incident.severity === severityFilter;

      const matchesSearch =
        !query ||
        item.incident.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        (item.rootCause ?? "").toLowerCase().includes(query);

      return matchesSeverity && matchesSearch;
    });
  }, [investigations, search, severityFilter]);

  const averageConfidence = investigations.length
    ? Math.round(
        investigations.reduce(
          (total, item) => total + (item.confidenceScore ?? 0),
          0,
        ) / investigations.length,
      )
    : 0;

  const establishedRootCauses = investigations.filter(
    (item) =>
      item.rootCause !== null &&
      !item.rootCause.toLowerCase().includes("insufficient evidence"),
  ).length;

  return (
    <div className="investigations-page">
      <header className="investigations-header">
        <div>
          <span className="investigations-eyebrow">
            INTELLIGENCE CENTER
          </span>
          <h1>Investigations</h1>
          <p>
            Review root-cause findings, evidence summaries and
            recommendations across incidents.
          </p>
        </div>

        <button
          className="investigations-refresh"
          onClick={() => void loadInvestigations(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw size={16} className={refreshing ? "spinning" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      <section className="investigations-stats">
        <div className="investigation-stat-card">
          <div className="investigation-stat-icon purple">
            <ClipboardList size={21} />
          </div>
          <span>TOTAL INVESTIGATIONS</span>
          <strong>{loading ? "—" : investigations.length}</strong>
          <p>Recorded investigation history</p>
        </div>

        <div className="investigation-stat-card">
          <div className="investigation-stat-icon blue">
            <BrainCircuit size={21} />
          </div>
          <span>AVERAGE CONFIDENCE</span>
          <strong>{loading ? "—" : `${averageConfidence}%`}</strong>
          <p>Across all recorded investigations</p>
        </div>

        <div className="investigation-stat-card">
          <div className="investigation-stat-icon green">
            <Target size={21} />
          </div>
          <span>ROOT CAUSES IDENTIFIED</span>
          <strong>{loading ? "—" : establishedRootCauses}</strong>
          <p>Findings beyond insufficient evidence</p>
        </div>

        <div className="investigation-stat-card">
          <div className="investigation-stat-icon orange">
            <TrendingUp size={21} />
          </div>
          <span>NEEDS MORE EVIDENCE</span>
          <strong>
            {loading
              ? "—"
              : investigations.filter(
                  (item) =>
                    !item.rootCause ||
                    item.rootCause.toLowerCase().includes("insufficient evidence"),
                ).length}
          </strong>
          <p>Investigations without an established cause</p>
        </div>
      </section>

      <section className="investigations-content">
        <div className="investigations-section-heading">
          <div>
            <h2>Investigation History</h2>
            <p>
              {filteredInvestigations.length} of {investigations.length} records
            </p>
          </div>
        </div>

        <div className="investigations-filters">
          <div className="investigations-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search investigations, incidents or root causes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={severityFilter}
            onChange={(event) =>
              setSeverityFilter(event.target.value as SeverityFilter)
            }
            aria-label="Filter by incident severity"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {loading && (
          <div className="investigations-state">
            Loading investigation history...
          </div>
        )}

        {error && (
          <div className="investigations-error" role="alert">
            <p>{error}</p>
            <button onClick={() => void loadInvestigations()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredInvestigations.length === 0 && (
          <div className="investigations-state">
            {investigations.length === 0
              ? "No investigations have been recorded yet."
              : "No investigations match your search or filter."}
          </div>
        )}

        {!loading && !error && filteredInvestigations.length > 0 && (
          <div className="investigation-list">
            {filteredInvestigations.map((item) => {
              const expanded = expandedId === item.id;

              return (
                <article className="investigation-card" key={item.id}>
                  <div className="investigation-card-top">
                    <div className="investigation-card-main">
                      <div className="investigation-badges">
                        <span
                          className={`investigation-severity ${item.incident.severity.toLowerCase()}`}
                        >
                          {item.incident.severity}
                        </span>

                        <span
                          className={`investigation-status ${item.incident.status
                            .toLowerCase()
                            .replace(/_/g, "-")}`}
                        >
                          {item.incident.status.replace(/_/g, " ")}
                        </span>
                      </div>

                      <h3>{item.incident.title}</h3>
                      <p>{item.summary}</p>

                      <span className="investigation-date">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="investigation-confidence">
                      <span>CONFIDENCE</span>
                      <strong>
                        {item.confidenceScore === null
                          ? "N/A"
                          : `${item.confidenceScore}%`}
                      </strong>
                      <div className="investigation-confidence-track">
                        <div
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, item.confidenceScore ?? 0),
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="investigation-root-cause">
                    <span>ROOT CAUSE ASSESSMENT</span>
                    <p>{item.rootCause || "Not established"}</p>
                  </div>

                  <button
                    className="investigation-expand"
                    onClick={() =>
                      setExpandedId(expanded ? null : item.id)
                    }
                    aria-expanded={expanded}
                  >
                    {expanded ? "Hide Details" : "View Details"}
                    {expanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>

                  {expanded && (
                    <div className="investigation-details">
                      <div>
                        <span>INVESTIGATION ID</span>
                        <p>{item.id}</p>
                      </div>

                      <div>
                        <span>INCIDENT ID</span>
                        <p>{item.incidentId}</p>
                      </div>

                      <div>
                        <span>RECOMMENDATIONS</span>

                        {item.recommendations.length > 0 ? (
                          <ul>
                            {item.recommendations.map(
                              (recommendation, index) => (
                                <li key={index}>{recommendation}</li>
                              ),
                            )}
                          </ul>
                        ) : (
                          <p>No recommendations recorded.</p>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="investigations-footer">
        SentinelOps · Investigation records are read-only in this workspace.
      </footer>
    </div>
  );
}