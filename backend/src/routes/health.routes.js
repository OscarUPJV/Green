import { Router } from "express";
import { checkDatabaseConnection } from "../config/database.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    const databaseConnected = await checkDatabaseConnection();

    res.json({
      status: "ok",
      database: databaseConnected ? "connected" : "unavailable"
    });
  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "unavailable",
      message: error.message
    });
  }
});

