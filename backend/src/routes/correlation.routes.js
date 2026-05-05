import { Router } from "express";
import { calculateCorrelations } from "../services/correlation.service.js";

export const correlationRouter = Router();

correlationRouter.get("/", async (req, res) => {
  try {
    const result = await calculateCorrelations({
      city: req.query.city?.toString(),
      from: req.query.from?.toString(),
      to: req.query.to?.toString()
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

