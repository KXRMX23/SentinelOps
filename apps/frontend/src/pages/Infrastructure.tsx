import { useCallback, useEffect, useState } from "react";
import {
  getInfrastructureStats,
  type InfrastructureContainer,
} from "../services/infrastructure.service";
import "./Infrastructure.css";

const SERVICE_DETAILS: Record<
  string,
  { label: string; port: string; category: string }
> = {
  "sentinelops-monitored-app": {
    label: "Monitored Application",
    port: "4001",
    category: "Application",
  },
  "sentinelops-prometheus": {
    label: "Prometheus",
    port: "9091",
    category: "Monitoring",
  },
  "sentinelops-grafana": {
    label: "Grafana",
    port: "3001",
    category: "Visualization",
  },
  "sentinelops-alloy": {
    label: "Grafana Alloy",
    port: "Internal",
    category: "Telemetry",
  },
  "sentinelops-loki": {
    label: "Loki",
    port: "3100",
    category: "Logging",
  },
  "sentinelops-postgres": {
    label: "PostgreSQL",
    port: "5433",
    category: "Database",
  },
};

function Infrastructure() {
  const [containers, setContainers] = useState<
    InfrastructureContainer[]
  >([]);
  const [timestamp, setTimestamp] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadInfrastructure = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const result = await getInfrastructureStats();
      setContainers(result.containers);
      setTimestamp(result.timestamp);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve infrastructure data.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadInfrastructure();
  }, [loadInfrastructure]);

  const totalMemory = containers.reduce((total, container) => {
  const value = Number.parseFloat(container.MemUsage ?? "0");
    return total + (Number.isFinite(value) ? value : 0);
  }, 0);

  const totalCpu = containers.reduce((total, container) => {
  const value = Number.parseFloat(container.CPUPerc ?? "0"); 
    return total + (Number.isFinite(value) ? value : 0);
  }, 0);

  if (loading) {
    return (
      <main className="infrastructure-page">
        <div className="infrastructure-loading">
          Loading infrastructure telemetry...
        </div>
      </main>
    );
  }

  return (
    <main className="infrastructure-page">
      <header className="infrastructure-header">
        <div>
          <div className="infrastructure-eyebrow">
            PLATFORM OPERATIONS
          </div>
          <h1>Infrastructure</h1>
          <p>
            Live container health, resource utilization and
            infrastructure visibility.
          </p>
        </div>

        <button
          className="infrastructure-refresh"
          onClick={() => void loadInfrastructure()}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </header>

      {error && (
        <div className="infrastructure-error" role="alert">
          {error}
        </div>
      )}

      <section className="infrastructure-summary">
        <article className="infrastructure-summary-card">
          <span>RUNNING CONTAINERS</span>
          <strong>{containers.length}</strong>
          <small>SentinelOps services</small>
        </article>

        <article className="infrastructure-summary-card">
          <span>COMBINED CPU</span>
          <strong>{totalCpu.toFixed(2)}%</strong>
          <small>Current container CPU usage</small>
        </article>

        <article className="infrastructure-summary-card">
          <span>MEMORY USAGE</span>
          <strong>{totalMemory.toFixed(2)} MiB</strong>
          <small>Combined container memory</small>
        </article>
      </section>

      <section className="infrastructure-section">
        <div className="infrastructure-section-heading">
          <div>
            <h2>Container Inventory</h2>
            <p>
              Runtime telemetry from the local Docker environment.
            </p>
          </div>
          {timestamp && (
            <span>
              Updated {new Date(timestamp).toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="infrastructure-container-list">
          {containers.map((container) => {
            const details = SERVICE_DETAILS[container.Name];

            return (
              <article
                className="infrastructure-container-card"
                key={container.ID}
              >
                <div className="infrastructure-container-heading">
                  <div>
                    <h3>
                      {details?.label ?? container.Name}
                    </h3>
                    <span>
                      {details?.category ?? "Infrastructure"}
                    </span>
                  </div>

                <span
                  className={`infrastructure-running ${
                    container.running ? "is-running" : "is-stopped"
                  }`}
                >
                  {container.status}
                </span>

                <span className={`infrastructure-health ${container.health}`}>
                  Health: {container.health}
                </span>  
                </div>

                <div className="infrastructure-container-metrics">
                  <div>
                    <span>CPU</span>
                    <strong>{container.CPUPerc}</strong>
                  </div>

                  <div>
                    <span>Memory</span>
                    <strong>{container.MemUsage}</strong>
                  </div>

                  <div>
                    <span>Memory %</span>
                    <strong>{container.MemPerc}</strong>
                  </div>

                  <div>
                    <span>Processes</span>
                    <strong>{container.PIDs}</strong>
                  </div>

                  <div>
                    <span>Host Port</span>
                    <strong>{details?.port ?? "N/A"}</strong>
                  </div>
                </div>

                <div className="infrastructure-container-io">
                  <span>Network I/O: {container.NetIO}</span>
                  <span>Block I/O: {container.BlockIO}</span>
                </div>
              </article>
            );
          })}
        </div>

        {!error && containers.length === 0 && (
          <div className="infrastructure-empty">
            No container telemetry is currently available.
          </div>
        )}
      </section>
    </main>
  );
}

export default Infrastructure;