import { useCallback, useEffect, useState } from "react";
import {
  getAnomalyDetection,
  getBackendHealth,
  getDatabaseHealth,
  getMonitoringLogs,
  type AnomalyDetectionResult,
  type HealthResponse,
  type LogResponse,
} from "../services/monitoring.service";
import "./Monitoring.css";

function formatDate(value?: string) {
  if (!value) return "Unavailable";
  return new Date(value).toLocaleString();
}

function metricLabel(metric: string) {
  const labels: Record<string, string> = {
    application_availability: "Application Availability",
    http_5xx_error_rate: "HTTP 5xx Error Rate",
    p95_response_latency: "P95 Response Latency",
  };

  return labels[metric] ?? metric.replaceAll("_", " ");
}

function formatMetricValue(metric: string, value: number) {
  if (metric === "http_5xx_error_rate") {
    return `${(value * 100).toFixed(2)}%`;
  }

  if (metric === "p95_response_latency") {
    return `${value.toFixed(3)} s`;
  }

  return value === 1 ? "Available" : String(value);
}

export default function Monitoring() {
  const [backend, setBackend] = useState<HealthResponse | null>(null);
  const [database, setDatabase] = useState<HealthResponse | null>(null);
  const [anomalyData, setAnomalyData] =
    useState<AnomalyDetectionResult | null>(null);
  const [logData, setLogData] = useState<LogResponse | null>(null);

  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [statusCode, setStatusCode] = useState("");
  const [minutes, setMinutes] = useState("15");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadMonitoring = useCallback(async () => {
    setRefreshing(true);
    setError("");

    const results = await Promise.allSettled([
      getBackendHealth(),
      getDatabaseHealth(),
      getAnomalyDetection(),
      getMonitoringLogs({
        minutes: Number(minutes),
        limit: 100,
        level: level
          ? (level as "error" | "warn" | "info" | "debug")
          : undefined,
        statusCode: statusCode || undefined,
        search: search || undefined,
      }),
    ]);

    const [backendResult, databaseResult, anomalyResult, logsResult] =
      results;

    if (backendResult.status === "fulfilled") {
      setBackend(backendResult.value);
    } else {
      setBackend(null);
    }

    if (databaseResult.status === "fulfilled") {
      setDatabase(databaseResult.value);
    } else {
      setDatabase(null);
    }

    if (anomalyResult.status === "fulfilled") {
      setAnomalyData(anomalyResult.value);
    } else {
      setAnomalyData(null);
    }

    if (logsResult.status === "fulfilled") {
      setLogData(logsResult.value);
    } else {
      setLogData(null);
    }

    const failed = results.filter(
      (result) => result.status === "rejected",
    ).length;

    if (failed > 0) {
      setError(
        `${failed} monitoring request(s) failed. Check backend, Prometheus and Loki availability.`,
      );
    }

    setLoading(false);
    setRefreshing(false);
  }, [minutes, level, statusCode, search]);

  useEffect(() => {
    void loadMonitoring();
  }, [loadMonitoring]);

  const criticalCount =
    anomalyData?.anomalies.filter(
      (item) => item.severity === "critical",
    ).length ?? 0;

  const warningCount =
    anomalyData?.anomalies.filter(
      (item) => item.severity === "warning",
    ).length ?? 0;

  const normalCount =
    anomalyData?.checks.filter(
      (item) => item.status === "normal",
    ).length ?? 0;

  const healthClass = (value: HealthResponse | null) =>
    value?.status === "healthy" ? "healthy" : "unavailable";

  if (loading) {
    return (
      <main className="monitoring-page">
        <div className="monitoring-loading">
          Loading monitoring data...
        </div>
      </main>
    );
  }

  return (
    <main className="monitoring-page">
      <header className="monitoring-header">
        <div>
          <div className="monitoring-eyebrow">
            OBSERVABILITY CENTER
          </div>
          <h1>Monitoring</h1>
          <p>
            Monitor application health, detect anomalies and inspect
            operational logs.
          </p>
        </div>

        <button
          className="monitoring-refresh"
          onClick={() => void loadMonitoring()}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </header>

      {error && (
        <div className="monitoring-error" role="alert">
          {error}
        </div>
      )}

      <section className="monitoring-section">
        <div className="monitoring-section-heading">
          <div>
            <h2>Infrastructure Health</h2>
            <p>Live connectivity checks from the backend.</p>
          </div>
        </div>

        <div className="monitoring-health-grid">
          <article className="monitoring-card">
            <span className="monitoring-card-label">
              BACKEND API
            </span>
            <div className="monitoring-health-value">
              <span
                className={`monitoring-status-dot ${healthClass(backend)}`}
              />
              {backend?.status === "healthy"
                ? "Healthy"
                : "Unavailable"}
            </div>
            <p>{backend?.service ?? "SentinelOps Backend"}</p>
          </article>

          <article className="monitoring-card">
            <span className="monitoring-card-label">
              DATABASE
            </span>
            <div className="monitoring-health-value">
              <span
                className={`monitoring-status-dot ${healthClass(database)}`}
              />
              {database?.status === "healthy"
                ? "Connected"
                : "Unavailable"}
            </div>
            <p>
              {database?.database ?? "PostgreSQL connection"}
            </p>
          </article>
        </div>
      </section>

      <section className="monitoring-section">
        <div className="monitoring-section-heading">
          <div>
            <h2>Anomaly Detection</h2>
            <p>
              Prometheus-backed application health evaluations.
            </p>
          </div>
          {anomalyData && (
            <span className="monitoring-evaluated">
              Evaluated {formatDate(anomalyData.evaluatedAt)}
            </span>
          )}
        </div>

        <div className="monitoring-stats-grid">
          <article className="monitoring-card">
            <span className="monitoring-card-label">
              CRITICAL ANOMALIES
            </span>
            <strong className="monitoring-stat critical-text">
              {criticalCount}
            </strong>
          </article>

          <article className="monitoring-card">
            <span className="monitoring-card-label">
              WARNING ANOMALIES
            </span>
            <strong className="monitoring-stat warning-text">
              {warningCount}
            </strong>
          </article>

          <article className="monitoring-card">
            <span className="monitoring-card-label">
              NORMAL CHECKS
            </span>
            <strong className="monitoring-stat success-text">
              {normalCount}
            </strong>
          </article>

          <article className="monitoring-card">
            <span className="monitoring-card-label">
              TOTAL CHECKS
            </span>
            <strong className="monitoring-stat">
              {anomalyData?.checks.length ?? 0}
            </strong>
          </article>
        </div>

        <div className="monitoring-panel">
          <h3>Metric Health Checks</h3>

          {!anomalyData ? (
            <p className="monitoring-empty">
              Anomaly evaluation is currently unavailable.
            </p>
          ) : (
            <div className="monitoring-check-list">
              {anomalyData.checks.map((check) => (
                <div
                  className="monitoring-check-row"
                  key={check.metric}
                >
                  <span>{metricLabel(check.metric)}</span>
                  <span
                    className={`monitoring-check-status ${check.status}`}
                  >
                    {check.status.replaceAll("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="monitoring-panel">
          <h3>Detected Anomalies</h3>

          {!anomalyData || anomalyData.anomalies.length === 0 ? (
            <p className="monitoring-empty">
              {anomalyData
                ? "No anomalies detected in the latest evaluation."
                : "Anomaly data unavailable."}
            </p>
          ) : (
            <div className="monitoring-anomaly-list">
              {anomalyData.anomalies.map((anomaly) => (
                <article
                  className="monitoring-anomaly"
                  key={anomaly.id}
                >
                  <div className="monitoring-anomaly-top">
                    <strong>{metricLabel(anomaly.metric)}</strong>
                    <span
                      className={`monitoring-severity ${anomaly.severity}`}
                    >
                      {anomaly.severity}
                    </span>
                  </div>

                  <p>{anomaly.reason}</p>

                  <div className="monitoring-anomaly-values">
                    <span>
                      Observed:{" "}
                      {formatMetricValue(
                        anomaly.metric,
                        anomaly.observedValue,
                      )}
                    </span>
                    <span>
                      Threshold:{" "}
                      {formatMetricValue(
                        anomaly.metric,
                        anomaly.threshold,
                      )}
                    </span>
                  </div>

                  <small>
                    Detected: {formatDate(anomaly.detectedAt)}
                  </small>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="monitoring-section">
        <div className="monitoring-section-heading">
          <div>
            <h2>Application Logs</h2>
            <p>
              Log streams retrieved from Loki through the backend API.
            </p>
          </div>
          <span className="monitoring-log-count">
            {logData?.count ?? 0} logs
          </span>
        </div>

        <div className="monitoring-panel">
          <div className="monitoring-filters">
            <input
              aria-label="Search logs"
              placeholder="Search log messages..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              aria-label="Log level"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="">All levels</option>
              <option value="error">Error</option>
              <option value="warn">Warning</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
            </select>

            <select
              aria-label="HTTP status code"
              value={statusCode}
              onChange={(event) => setStatusCode(event.target.value)}
            >
              <option value="">All HTTP statuses</option>
              <option value="200">200</option>
              <option value="400">400</option>
              <option value="401">401</option>
              <option value="403">403</option>
              <option value="404">404</option>
              <option value="500">500</option>
              <option value="502">502</option>
              <option value="503">503</option>
            </select>

            <select
              aria-label="Log time range"
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            >
              <option value="5">Last 5 minutes</option>
              <option value="15">Last 15 minutes</option>
              <option value="30">Last 30 minutes</option>
              <option value="60">Last hour</option>
              <option value="360">Last 6 hours</option>
              <option value="1440">Last 24 hours</option>
            </select>
          </div>

          <div className="monitoring-log-summary">
            Retrieved {logData?.totalRetrieved ?? 0} records from Loki.
          </div>

          {!logData ? (
            <p className="monitoring-empty">
              Log data unavailable. Check Loki connectivity.
            </p>
          ) : logData.logs.length === 0 ? (
            <p className="monitoring-empty">
              No logs match the selected filters.
            </p>
          ) : (
            <div className="monitoring-log-list">
              {logData.logs.map((log, index) => {
                let message = log.line;
                let parsedLevel = log.labels.detected_level ?? "info";

                try {
                  const parsed = JSON.parse(log.line) as {
                    level?: number | string;
                    msg?: string;
                    message?: string;
                  };

                  message =
                    parsed.msg ?? parsed.message ?? log.line;

                  if (typeof parsed.level === "number") {
                    parsedLevel =
                      parsed.level >= 50
                        ? "error"
                        : parsed.level >= 40
                          ? "warn"
                          : parsed.level >= 30
                            ? "info"
                            : "debug";
                  } else if (parsed.level) {
                    parsedLevel = parsed.level;
                  }
                } catch {
                  // Preserve plain-text log messages.
                }

                return (
                  <article
                    className="monitoring-log-row"
                    key={`${log.timestamp}-${index}`}
                  >
                    <span className="monitoring-log-time">
                      {formatDate(
                        new Date(
                          Number(log.timestamp) / 1_000_000,
                        ).toISOString(),
                      )}
                    </span>

                    <span
                      className={`monitoring-log-level ${String(
                        parsedLevel,
                      ).toLowerCase()}`}
                    >
                      {parsedLevel}
                    </span>

                    <span className="monitoring-log-message">
                      {message}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <footer className="monitoring-footer">
        SentinelOps Observability · Data supplied by backend,
        Prometheus anomaly evaluation and Loki.
      </footer>
    </main>
  );
}