import { Router } from "express";
import { collectMeasurement } from "../services/collection.service.js";

export const collectionRouter = Router();

collectionRouter.post("/", async (req, res) => {
  try {
    const result = await collectMeasurement({
      city: req.body?.city || "Amiens",
      zone: req.body?.zone || process.env.ELECTRICITYMAPS_ZONE || "FR"
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(502).json({
      status: "error",
      message: error.message
    });
  }
});

