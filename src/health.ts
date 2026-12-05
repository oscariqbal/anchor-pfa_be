import { Request, Response } from "express";
import { prisma } from "./lib/prisma";

export async function health(_req: Request, res: Response) {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("[HEALTHCHECK ERROR]", error);
    return res.status(503).json({ status: "error" });
  }
}