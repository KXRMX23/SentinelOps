import type { Request, Response } from "express";
import prisma from "../prisma";

export const getInvestigations = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const investigations = await prisma.investigation.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        incident: {
          select: {
            id: true,
            title: true,
            severity: true,
            status: true,
          },
        },
      },
    });

    res.status(200).json({
      status: "success",
      data: investigations,
      count: investigations.length,
    });
  } catch (error) {
    console.error("Get investigations error:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch investigations",
    });
  }
};