import type { IncidentSeverity } from "../generated/prisma/enums";

export interface RecoveryPlaybook {
  id: string;
  name: string;
  description: string;
  supportedSeverities: IncidentSeverity[];
  triggerConditions: string[];
  steps: string[];
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  requiresApproval: true;
}

const recoveryPlaybooks: RecoveryPlaybook[] = [
  {
    id: "high-error-rate",
    name: "High HTTP Error Rate Investigation",
    description:
      "Investigate elevated HTTP 5xx responses and identify the affected service.",
    supportedSeverities: ["CRITICAL", "HIGH", "MEDIUM"],
    triggerConditions: [
      "Elevated HTTP 5xx error rate",
      "Backend service errors",
    ],
    steps: [
      "Inspect recent backend error logs.",
      "Check service health and dependency availability.",
      "Review recent deployments and configuration changes.",
      "Identify the affected endpoints and dependencies.",
      "Recommend a corrective action based on verified evidence.",
    ],
    riskLevel: "LOW",
    requiresApproval: true,
  },
  {
    id: "high-latency",
    name: "High Latency Investigation",
    description:
      "Investigate elevated response times and identify performance bottlenecks.",
    supportedSeverities: ["CRITICAL", "HIGH", "MEDIUM"],
    triggerConditions: [
      "Elevated P95 response latency",
      "Slow backend responses",
    ],
    steps: [
      "Inspect response latency metrics.",
      "Review backend logs for slow operations.",
      "Check database connectivity and query performance.",
      "Inspect resource utilization.",
      "Recommend an evidence-based performance correction.",
    ],
    riskLevel: "LOW",
    requiresApproval: true,
  },
  {
    id: "service-unavailable",
    name: "Service Availability Investigation",
    description:
      "Investigate an unavailable or unhealthy monitored service.",
    supportedSeverities: ["CRITICAL", "HIGH"],
    triggerConditions: [
      "Backend health check failure",
      "Service unavailable",
    ],
    steps: [
      "Verify the service health endpoint.",
      "Inspect application and container logs.",
      "Check database and dependency connectivity.",
      "Identify the reason for service unavailability.",
      "Recommend a recovery procedure for operator approval.",
    ],
    riskLevel: "MEDIUM",
    requiresApproval: true,
  },
];

export function getRecoveryPlaybooks(): RecoveryPlaybook[] {
  return recoveryPlaybooks;
}

export function getRecoveryPlaybookById(
  playbookId: string,
): RecoveryPlaybook | undefined {
  return recoveryPlaybooks.find(
    (playbook) => playbook.id === playbookId,
  );
}

export function getPlaybooksForSeverity(
  severity: IncidentSeverity,
): RecoveryPlaybook[] {
  return recoveryPlaybooks.filter((playbook) =>
    playbook.supportedSeverities.includes(severity),
  );
}