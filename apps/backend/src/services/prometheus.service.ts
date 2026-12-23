const PROMETHEUS_URL =
  process.env.PROMETHEUS_URL || "http://localhost:9091";

interface PrometheusQueryResponse {
  status: string;
  data?: {
    resultType: string;
    result: Array<{
      metric: Record<string, string>;
      value: [number, string];
    }>;
  };
}

export interface PrometheusMetric {
  metric: Record<string, string>;
  timestamp: number;
  value: number;
}

export async function queryPrometheus(
  query: string,
): Promise<PrometheusMetric[]> {
  if (!query.trim()) {
    throw new Error("Prometheus query cannot be empty");
  }

  const params = new URLSearchParams({ query });

  const response = await fetch(
    `${PROMETHEUS_URL}/api/v1/query?${params.toString()}`,
    { signal: AbortSignal.timeout(10000) },
  );

  if (!response.ok) {
    throw new Error(
      `Prometheus query failed with status ${response.status}`,
    );
  }

  const payload =
    (await response.json()) as PrometheusQueryResponse;

  if (payload.status !== "success" || !payload.data) {
    throw new Error("Prometheus returned an invalid query response");
  }

  return payload.data.result.map((result) => ({
    metric: result.metric,
    timestamp: result.value[0],
    value: Number(result.value[1]),
  }));
}