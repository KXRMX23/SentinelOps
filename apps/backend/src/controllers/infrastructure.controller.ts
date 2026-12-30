import type { Request, Response } from "express";
import { execFile } from "node:child_process";

const CONTAINERS = [
  "sentinelops-monitored-app",
  "sentinelops-prometheus",
  "sentinelops-grafana",
  "sentinelops-alloy",
  "sentinelops-loki",
  "sentinelops-postgres",
];

interface DockerContainer {
  Name: string;
  State: {
    Status: string;
    Running: boolean;
    Health?: {
      Status: string;
    };
  };
}

export function getInfrastructureStats(
  _req: Request,
  res: Response,
): void {
  execFile(
    "docker",
    ["inspect", ...CONTAINERS],
    { timeout: 15000, maxBuffer: 1024 * 1024 },
    (inspectError, inspectOutput) => {
      let inspected: DockerContainer[] = [];

      try {
        inspected = JSON.parse(inspectOutput || "[]");
      } catch {
        res.status(503).json({
          message: "Unable to inspect Docker containers.",
        });
        return;
      }

      const containerStates = inspected.map((container) => ({
        name: container.Name.replace(/^\//, ""),
        status: container.State.Status,
        running: container.State.Running,
        health: container.State.Health?.Status ?? "unavailable",
      }));

      const runningNames = containerStates
        .filter((container) => container.running)
        .map((container) => container.name);

      const missingContainers = CONTAINERS.filter(
        (name) =>
          !containerStates.some((container) => container.name === name),
      );

      if (runningNames.length === 0) {
        res.status(503).json({
          message: "No SentinelOps containers are running.",
          containers: containerStates,
          missingContainers,
        });
        return;
      }

      execFile(
        "docker",
        [
          "stats",
          "--no-stream",
          "--format",
          "{{json .}}",
          ...runningNames,
        ],
        { timeout: 15000, maxBuffer: 1024 * 1024 },
        (statsError, stdout, stderr) => {
          if (statsError) {
            console.error("Docker stats failed:", stderr || statsError.message);
            res.status(503).json({
              message: "Unable to retrieve Docker resource metrics.",
              containers: containerStates,
              missingContainers,
            });
            return;
          }

          try {
            const stats = stdout
              .trim()
              .split("\n")
              .filter(Boolean)
              .map((line) => JSON.parse(line));

            const containers = containerStates.map((container) => ({
              ...container,
              ...(stats.find(
                (item) => item.Name === container.name,
              ) ?? {}),
            }));

            res.json({
              timestamp: new Date().toISOString(),
              count: containers.length,
              missingContainers,
              partial: Boolean(inspectError) || missingContainers.length > 0,
              containers,
            });
          } catch {
            res.status(500).json({
              message: "Unable to parse Docker statistics.",
            });
          }
        },
      );
    },
  );
}