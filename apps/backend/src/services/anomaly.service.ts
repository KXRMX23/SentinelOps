import {
  queryPrometheus,
  type PrometheusMetric,
} from "./prometheus.service";

export type AnomalySeverity = "critical" | "warning";

export interface AnomalyFinding {
  id: string;
  metric: string;
  severity: AnomalySeverity;
  observedValue: number;
  threshold: number;
  detectedAt: string;
  reason: string;
}

export interface AnomalyDetectionResult {
  evaluatedAt: string;
  anomalies: AnomalyFinding[];
  checks: {
    metric: string;
    status: "normal" | "anomaly" | "insufficient_data";
  }[];
}

function createFinding(
  id: string,
  metric: string,
  severity: AnomalySeverity,
  observedValue: number,
  threshold: number,
  reason: string,
): AnomalyFinding {
  return {
    id,
    metric,
    severity,
    observedValue,
    threshold,
    detectedAt: new Date().toISOString(),
    reason,
  };
}

function getMetricValue(
  results: PrometheusMetric[],
): number | null {
  if (results.length === 0) {
    return null;
  }

  return results[0].value;
}

export async function detectAnomalies(): Promise<AnomalyDetectionResult> {
  const evaluatedAt = new Date().toISOString();
  const anomalies: AnomalyFinding[] = [];
  const checks: AnomalyDetectionResult["checks"] = [];

  // 1. Application availability
  const availability = await queryPrometheus(
    'up{job="sentinelops-monitored-app"}',
  );

  const availabilityValue = getMetricValue(availability);

  if (availabilityValue === null) {
    checks.push({
      metric: "application_availability",
      status: "insufficient_data",
    });
  } else if (availabilityValue === 0) {
    anomalies.push(
      createFinding(
        "APP_UNAVAILABLE",
        "application_availability",
        "critical",
        availabilityValue,
        1,
        "Prometheus cannot scrape the monitored application.",
      ),
    );

    checks.push({
      metric: "application_availability",
      status: "anomaly",
    });
  } else {
    checks.push({
      metric: "application_availability",
      status: "normal",
    });
  }

  // 2. HTTP 5xx error rate
  const errorRate = await queryPrometheus(`
    (
      sum(rate(monitored_app_http_requests_total{status_code=~"5.."}[1m]))
      or vector(0)
    )
    /
    clamp_min(sum(rate(monitored_app_http_requests_total[1m])), 0.001)
  `);

  const errorRateValue = getMetricValue(errorRate);
  const errorRateThreshold = 0.05;

  if (errorRateValue === null) {
    checks.push({
      metric: "http_5xx_error_rate",
      status: "insufficient_data",
    });
  } else if (errorRateValue > errorRateThreshold) {
    anomalies.push(
      createFinding(
        "HIGH_HTTP_5XX_RATE",
        "http_5xx_error_rate",
        "warning",
        errorRateValue,
        errorRateThreshold,
        "HTTP 5xx error rate has exceeded 5%.",
      ),
    );

    checks.push({
      metric: "http_5xx_error_rate",
      status: "anomaly",
    });
  } else {
    checks.push({
      metric: "http_5xx_error_rate",
      status: "normal",
    });
  }

  // 3. P95 response latency
  const latency = await queryPrometheus(`
    histogram_quantile(
      0.95,
      sum by (le) (
        rate(monitored_app_http_request_duration_seconds_bucket[5m])
      )
    )
  `);

  const latencyValue = getMetricValue(latency);
  const latencyThreshold = 1;

  if (latencyValue === null) {
    checks.push({
      metric: "p95_response_latency",
      status: "insufficient_data",
    });
  } else if (latencyValue > latencyThreshold) {
    anomalies.push(
      createFinding(
        "HIGH_P95_LATENCY",
        "p95_response_latency",
        "warning",
        latencyValue,
        latencyThreshold,
        "P95 response latency has exceeded 1 second.",
      ),
    );

    checks.push({
      metric: "p95_response_latency",
      status: "anomaly",
    });
  } else {
    checks.push({
      metric: "p95_response_latency",
      status: "normal",
    });
  }

  return {
    evaluatedAt,
    anomalies,
    checks,
  };
}