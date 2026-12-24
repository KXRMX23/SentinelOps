import express, { type Request, type Response, type NextFunction } from "express";
import pino from "pino";
import {
  Registry,
  collectDefaultMetrics,
  Counter,
  Histogram,
} from "@prometheus-io/client";

const app = express();
const PORT = Number(process.env.PORT) || 4001;

// Structured JSON logger
const logger = pino({
  level: process.env.LOG_LEVEL || "info",
});

// Prometheus registry
const register = new Registry();

// Collect Node.js runtime metrics
collectDefaultMetrics({ register });

// Total HTTP requests
const httpRequestsTotal = new Counter({
  name: "monitored_app_http_requests_total",
  help: "Total number of HTTP requests received",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

// HTTP response duration
const httpRequestDuration = new Histogram({
  name: "monitored_app_http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register],
});

// Parse JSON request bodies
app.use(express.json());

// HTTP request logging and metrics middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const startTime = process.hrtime.bigint();

  res.on("finish", () => {
    // Exclude Prometheus scrapes from application request metrics
    if (req.path === "/metrics") {
      return;
    }

    const durationSeconds =
      Number(process.hrtime.bigint() - startTime) / 1_000_000_000;

    const route = req.route?.path
      ? `${req.baseUrl}${req.route.path}`
      : "unmatched";

    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };

    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, durationSeconds);

  const logContext = {
  method: req.method,
  path: req.path,
  statusCode: res.statusCode,
  responseTimeMs: Number((durationSeconds * 1000).toFixed(2)),
};

if (res.statusCode >= 500) {
  logger.error(logContext, "HTTP request failed");
} else if (res.statusCode >= 400) {
  logger.warn(logContext, "HTTP request completed with client error");
} else {
  logger.info(logContext, "HTTP request completed");
}

});
next();
});

// Root endpoint
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    service: "SentinelOps Monitored Application",
    status: "running",
  });
});

// Application health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    service: "monitored-app",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Prometheus metrics endpoint
app.get("/metrics", async (_req: Request, res: Response) => {
  try {
    res.setHeader("Content-Type", register.contentType);
    res.status(200).send(await register.metrics());
  } catch (error) {
    logger.error({ err: error }, "Failed to collect Prometheus metrics");
    res.status(500).send("Failed to collect metrics");
  }
});



// Handle unknown routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: "Route not found",
  });
});

// Start monitored application
app.listen(PORT, () => {
  logger.info(
    {
      port: PORT,
      service: "SentinelOps Monitored Application",
    },
    "Monitored application started",
  );
});