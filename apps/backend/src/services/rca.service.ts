import prisma from "../prisma";
import { queryLoki } from "./loki.service";
import { queryPrometheus } from "./prometheus.service";

type RCASeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

interface RCAEvidence {
  source: "PROMETHEUS" | "LOKI" | "ALERT";
  description: string;
  observedAt?: string;
}

interface RCAHypothesis {
  cause: string;
  confidence: number;
  evidence: RCAEvidence[];
  recommendations: string[];
}

interface RCAResult {
  incidentId: string;
  analyzedAt: string;
  evidenceWindowMinutes: number;
  evidenceSummary: {
    alerts: number;
    relevantLogs: number;
    metricsAvailable: number;
  };
  hypotheses: RCAHypothesis[];
  conclusion: string;
  limitations: string[];
}

const ERROR_RATE_THRESHOLD = 0.05;
const LATENCY_THRESHOLD = 1;

export async function analyzeIncident(
  incidentId: string,
  windowMinutes = 15,
  persistInvestigation = true,
): Promise<RCAResult | null> {
  const incident = await prisma.incident.findUnique({
    where: { id: incidentId },
    include: {
      alerts: true,
    },
  });

  if (!incident) {
    return null;
  }

  const end = Date.now();
  const start = end - windowMinutes * 60 * 1000;

  const limitations: string[] = [];

  const [availabilityResult, errorRateResult, latencyResult, logs] =
    await Promise.allSettled([
      queryPrometheus(
        'up{job="sentinelops-monitored-app"}',
      ),
      queryPrometheus(`
        (
          sum(rate(monitored_app_http_requests_total{status_code=~"5.."}[1m]))
          or vector(0)
        )
        /
        clamp_min(sum(rate(monitored_app_http_requests_total[1m])), 0.001)
      `),
      queryPrometheus(`
        histogram_quantile(
          0.95,
          sum by (le) (
            rate(monitored_app_http_request_duration_seconds_bucket[5m])
          )
        )
      `),
      queryLoki({
        start: start * 1_000_000,
        end: end * 1_000_000,
        limit: 1000,
      }),
    ]);

  const evidence: RCAEvidence[] = [];

  const availability =
    availabilityResult.status === "fulfilled"
      ? availabilityResult.value[0]?.value
      : undefined;

  const errorRate =
    errorRateResult.status === "fulfilled"
      ? errorRateResult.value[0]?.value
      : undefined;

  const latency =
    latencyResult.status === "fulfilled"
      ? latencyResult.value[0]?.value
      : undefined;

  if (availabilityResult.status === "rejected") {
    limitations.push("Prometheus availability query failed.");
  }

  if (errorRateResult.status === "rejected") {
    limitations.push("Prometheus error-rate query failed.");
  }

  if (latencyResult.status === "rejected") {
    limitations.push("Prometheus latency query failed.");
  }

  if (logs.status === "rejected") {
    limitations.push("Loki log retrieval failed.");
  }

  if (
  availabilityResult.status === "fulfilled" &&
  availability === undefined
) {
  limitations.push("Application availability metric is unavailable.");
}

if (
  errorRateResult.status === "fulfilled" &&
  errorRate === undefined
) {
  limitations.push("HTTP error-rate metric is unavailable.");
}

if (
  latencyResult.status === "fulfilled" &&
  latency === undefined
) {
  limitations.push("P95 latency metric is unavailable.");
}

  if (availability !== undefined) {
    evidence.push({
      source: "PROMETHEUS",
      description: availability === 0
        ? "Monitored application is unavailable."
        : "Monitored application is reachable.",
    });
  }

  if (errorRate !== undefined) {
    evidence.push({
      source: "PROMETHEUS",
      description: `HTTP 5xx error rate: ${(errorRate * 100).toFixed(2)}%.`,
    });
  }

  if (latency !== undefined) {
    evidence.push({
      source: "PROMETHEUS",
      description: `P95 response latency: ${latency.toFixed(3)} seconds.`,
    });
  }

  const relevantLogs = logs.status === "fulfilled"
    ? logs.value.filter((log) => {
        const timestamp = Number(log.timestamp) / 1_000_000;
        return timestamp >= start && timestamp <= end;
      }).filter((log) => {
        try {
          const parsed = JSON.parse(log.line);
        return (
  (typeof parsed.level === "number" && parsed.level >= 50) ||
  (typeof parsed.statusCode === "number" &&
    parsed.statusCode >= 500)
);  
        } catch {
          return false;
        }
      })
    : [];

  for (const log of relevantLogs) {
    evidence.push({
      source: "LOKI",
      description: log.line,
      observedAt: new Date(
        Number(log.timestamp) / 1_000_000,
      ).toISOString(),
    });
  }

  const relevantAlerts = incident.alerts.filter((alert) => {
  const alertTimestamp = alert.startsAt.getTime();
  return alertTimestamp >= start && alertTimestamp <= end;
});

for (const alert of relevantAlerts) {
  evidence.push({
    source: "ALERT",
    description: `Alert ${alert.name}: ${alert.description ?? alert.status}`,
    observedAt: alert.startsAt.toISOString(),
  });
}

  const hypotheses: RCAHypothesis[] = [];

  if (availability === 0) {
    hypotheses.push({
      cause: "Monitored application availability failure",
      confidence: 90,
      evidence: evidence.filter(
        (item) =>
          item.source === "PROMETHEUS" &&
          item.description.includes("unavailable"),
      ),
      recommendations: [
        "Inspect monitored application container health.",
        "Review application startup and runtime logs.",
        "Check container restart history and dependency availability.",
      ],
    });
  }

  if (
    errorRate !== undefined &&
    errorRate > ERROR_RATE_THRESHOLD
  ) {
    hypotheses.push({
      cause: "Elevated HTTP 5xx server error rate",
      confidence: 85,
      evidence: evidence.filter(
        (item) =>
          item.source === "PROMETHEUS" &&
          item.description.includes("error rate"),
      ),
      recommendations: [
        "Inspect recent application error logs.",
        "Review failing API routes and dependency responses.",
        "Identify recurring server-side exceptions.",
      ],
    });
  }

  if (
    latency !== undefined &&
    latency > LATENCY_THRESHOLD
  ) {
    hypotheses.push({
      cause: "Elevated application response latency",
      confidence: 80,
      evidence: evidence.filter(
        (item) =>
          item.source === "PROMETHEUS" &&
          item.description.includes("latency"),
      ),
      recommendations: [
        "Inspect slow API requests.",
        "Check database and downstream dependency response times.",
        "Review resource utilization and request duration trends.",
      ],
    });
  }

  if (relevantLogs.length > 0) {
    hypotheses.push({
      cause: "Application warnings or errors detected in logs",
      confidence: 70,
      evidence: evidence.filter(
        (item) => item.source === "LOKI",
      ),
      recommendations: [
        "Inspect correlated warning and error log entries.",
        "Identify repeated exceptions or failing request patterns.",
        "Compare log timestamps with alert and metric changes.",
      ],
    });
  }

  hypotheses.sort(
    (a, b) => b.confidence - a.confidence,
  );

  const conclusion = hypotheses.length > 0
    ? "Potential root causes were identified from available monitoring evidence. These hypotheses require operator verification."
    : "No root-cause hypothesis could be established from the available evidence.";

  const result: RCAResult = {
    incidentId,
    analyzedAt: new Date().toISOString(),
    evidenceWindowMinutes: windowMinutes,
    evidenceSummary: {
      alerts: relevantAlerts.length,
      relevantLogs: relevantLogs.length,
      metricsAvailable: [
        availability,
        errorRate,
        latency,
      ].filter((value) => value !== undefined).length,
    },
    hypotheses,
    conclusion,
    limitations,
  };

  if (persistInvestigation) {
    await prisma.investigation.create({
      data: {
        incidentId,
        summary: conclusion,
        rootCause: hypotheses[0]?.cause ?? null,
        confidenceScore: hypotheses[0]?.confidence ?? null,
        recommendations: hypotheses[0]?.recommendations ?? [],
      },
    });
  }

  return result;
}