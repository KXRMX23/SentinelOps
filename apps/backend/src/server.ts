import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./prisma";
import incidentRoutes from "./routes/incident.routes";
import logRoutes from "./routes/log.routes";
import anomalyRoutes from "./routes/anomaly.routes";
import rcaRoutes from "./routes/rca.routes";
import intelligenceRoutes from "./routes/intelligence.routes";
import aiRoutes from "./routes/ai.routes";
import aiAnalysisRoutes from "./routes/ai-analysis.routes";
import recoveryPlaybookRoutes from "./routes/recovery-playbook.routes";
import authRoutes from "./routes/auth.routes";
import recoveryApprovalRoutes from "./routes/recovery-approval.routes";
import incidentReportRoutes from "./routes/incident-report.routes";
import investigationRoutes from "./routes/investigation.routes";
import analyticsRoutes from "./routes/analytics.routes";
import infrastructureRoutes from "./routes/infrastructure.routes";
import auditRoutes from "./routes/audit.routes";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/incidents", incidentRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/anomalies", anomalyRoutes);
app.use("/api/rca", rcaRoutes);
app.use("/api/incidents", intelligenceRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ai/incidents", aiAnalysisRoutes);
app.use("/api/incidents", recoveryPlaybookRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/recovery-actions", recoveryApprovalRoutes);
app.use("/api/incidents", incidentReportRoutes);
app.use("/api/investigations", investigationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/infrastructure", infrastructureRoutes);
app.use("/api/audit-logs", auditRoutes);

// Backend health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "SentinelOps Backend",
    timestamp: new Date().toISOString(),
  });
});

// Database health check
app.get("/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "healthy",
      database: "connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
    });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`SentinelOps backend running on port ${PORT}`);
});