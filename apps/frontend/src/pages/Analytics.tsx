import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  getAnalytics,
  type AnalyticsData,
} from "../services/analytics.service";
import "./Analytics.css";

function formatHours(hours: number | null): string {
  if (hours === null) return "N/A";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  return `${hours.toFixed(1)} hrs`;
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
  });
}

function MetricCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="analytics-metric-card">
      <div className="analytics-metric-top">
        <span>{label}</span>
        <span className="analytics-metric-icon">{icon}</span>
      </div>
      <strong className="analytics-metric-value">{value}</strong>
      <span className="analytics-metric-description">{description}</span>
    </article>
  );
}

function DistributionChart({
  title,
  items,
  type,
}: {
  title: string;
  items: { severity?: string; status?: string; count: number }[];
  type: "severity" | "status";
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  const colors: Record<string, string> = {
    CRITICAL: "#ef4444",
    HIGH: "#f97316",
    MEDIUM: "#eab308",
    LOW: "#22c55e",
    OPEN: "#3b82f6",
    INVESTIGATING: "#a78bfa",
    AWAITING_APPROVAL: "#eab308",
    RESOLVING: "#06b6d4",
    RESOLVED: "#22c55e",
    CLOSED: "#64748b",
  };

  return (
    <section className="analytics-panel">
      <div className="analytics-panel-heading">
        <h3>{title}</h3>
        <span>{total} total</span>
      </div>

      {items.length === 0 ? (
        <div className="analytics-empty">No data available yet.</div>
      ) : (
        <div className="analytics-distribution">
          {items.map((item) => {
            const name =
              type === "severity" ? item.severity! : item.status!;
            const percentage = total > 0 ? (item.count / total) * 100 : 0;

            return (
              <div className="analytics-distribution-row" key={name}>
                <div className="analytics-distribution-label">
                  <span
                    className="analytics-dot"
                    style={{ backgroundColor: colors[name] ?? "#64748b" }}
                  />
                  <span>{name.replaceAll("_", " ")}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="analytics-progress-track">
                  <div
                    className="analytics-progress-fill"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: colors[name] ?? "#64748b",
                    }}
                  />
                </div>
                <small>{percentage.toFixed(1)}%</small>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function IncidentTrendChart({
  data,
}: {
  data: AnalyticsData["incidentTrend"];
}) {
  const maxCount = Math.max(...data.map((item) => item.count), 1);
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="analytics-panel analytics-trend-panel">
      <div className="analytics-panel-heading">
        <div>
          <h3>Incident Activity</h3>
          <p>Daily incidents created over the last 30 days</p>
        </div>
        <strong>{total} incidents</strong>
      </div>

      {total === 0 ? (
        <div className="analytics-empty">No incidents recorded in this period.</div>
      ) : (
        <div className="analytics-trend-chart">
          {data.map((item) => (
            <div
              className="analytics-trend-column"
              key={item.date}
              title={`${formatDate(item.date)}: ${item.count} incidents`}
            >
              <span className="analytics-trend-value">
                {item.count > 0 ? item.count : ""}
              </span>
              <div className="analytics-trend-bar-area">
                <div
                  className="analytics-trend-bar"
                  style={{
                    height: `${Math.max((item.count / maxCount) * 100, item.count > 0 ? 8 : 0)}%`,
                  }}
                />
              </div>
              <span className="analytics-trend-date">
                {formatDate(item.date)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getAnalytics();
      setAnalytics(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load analytics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="analytics-state">
        <RefreshCw className="analytics-spinner" size={28} />
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-state analytics-error">
        <AlertCircle size={30} />
        <h3>Unable to load analytics</h3>
        <p>{error}</p>
        <button onClick={loadAnalytics}>
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  if (!analytics) return null;

  const { overview, resolution, recovery, investigation } = analytics;

  return (
    <main className="analytics-page">
      <header className="analytics-header">
        <div>
          <div className="analytics-eyebrow">
            <BarChart3 size={15} /> PLATFORM INSIGHTS
          </div>
          <h1>Analytics Overview</h1>
          <p>
            Monitor incident trends, recovery performance, and investigation
            intelligence.
          </p>
        </div>

        <button className="analytics-refresh" onClick={loadAnalytics}>
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      <section className="analytics-metrics-grid">
        <MetricCard
          label="Total Incidents"
          value={overview.totalIncidents}
          description="All recorded incidents"
          icon={<Activity size={19} />}
        />
        <MetricCard
          label="Open Incidents"
          value={overview.openIncidents}
          description="Currently unresolved"
          icon={<AlertCircle size={19} />}
        />
        <MetricCard
          label="Resolved Incidents"
          value={overview.resolvedIncidents}
          description="Resolved or closed"
          icon={<CheckCircle2 size={19} />}
        />
        <MetricCard
          label="Investigations"
          value={overview.totalInvestigations}
          description="Recorded investigations"
          icon={<Target size={19} />}
        />
        <MetricCard
          label="Recovery Actions"
          value={overview.totalRecoveryActions}
          description="Total recorded actions"
          icon={<ShieldCheck size={19} />}
        />
      </section>

      <section className="analytics-chart-grid">
        <DistributionChart
          title="Severity Distribution"
          items={analytics.severityDistribution}
          type="severity"
        />
        <DistributionChart
          title="Incident Status"
          items={analytics.statusDistribution}
          type="status"
        />
      </section>

      <IncidentTrendChart data={analytics.incidentTrend} />

      <section className="analytics-performance-grid">
        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <h3>Recovery Performance</h3>
            <ShieldCheck size={19} />
          </div>
          <div className="analytics-performance-value">
            {recovery.successRate === null
              ? "N/A"
              : `${recovery.successRate.toFixed(1)}%`}
          </div>
          <p>Successful recovery actions</p>
          <div className="analytics-stat-list">
            <div>
              <span>Total actions</span>
              <strong>{recovery.totalActions}</strong>
            </div>
            <div>
              <span>Successful</span>
              <strong>{recovery.successfulActions}</strong>
            </div>
            {recovery.distribution.map((item) => (
              <div key={item.status}>
                <span>{item.status?.replaceAll("_", " ")}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <h3>Investigation Intelligence</h3>
            <Target size={19} />
          </div>
          <div className="analytics-performance-value">
            {investigation.averageConfidence === null
              ? "N/A"
              : `${investigation.averageConfidence.toFixed(1)}%`}
          </div>
          <p>Average investigation confidence</p>
          <div className="analytics-stat-list">
            <div>
              <span>Total investigations</span>
              <strong>{investigation.totalInvestigations}</strong>
            </div>
            <div>
              <span>Scored investigations</span>
              <strong>{investigation.confidenceSampleCount}</strong>
            </div>
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <h3>Resolution Performance</h3>
            <Clock3 size={19} />
          </div>
          <div className="analytics-performance-value">
            {formatHours(resolution.averageResolutionHours)}
          </div>
          <p>Average incident resolution time</p>
          <div className="analytics-stat-list">
            <div>
              <span>Resolved incidents measured</span>
              <strong>{resolution.resolvedIncidentCount}</strong>
            </div>
            <div>
              <span>Measurement</span>
              <strong>Start to resolution</strong>
            </div>
          </div>
        </article>
      </section>

      <footer className="analytics-footer">
        <TrendingUp size={15} />
        Analytics are calculated from live SentinelOps database records.
      </footer>
    </main>
  );
}