import { Router } from "express";
import {
  findCarbonMeasurements,
  findDashboardMeasurements,
  findMeasurements,
  findWeatherMeasurements
} from "../repositories/measurement.repository.js";

export const measurementRouter = Router();

measurementRouter.get("/measurements", async (req, res) => {
  try {
    const measurements = await findMeasurements(getFilters(req));
    res.json({ count: measurements.length, data: measurements });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

measurementRouter.get("/weather", async (req, res) => {
  try {
    const weather = await findWeatherMeasurements(getFilters(req));
    res.json({ count: weather.length, data: weather });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

measurementRouter.get("/carbon", async (req, res) => {
  try {
    const carbon = await findCarbonMeasurements(getFilters(req));
    res.json({ count: carbon.length, data: carbon });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

measurementRouter.get("/dashboard", async (req, res) => {
  try {
    const dashboard = await findDashboardMeasurements(getFilters(req));
    res.json({ count: dashboard.length, data: dashboard });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

function getFilters(req) {
  return {
    city: req.query.city?.toString(),
    from: req.query.from?.toString(),
    to: req.query.to?.toString()
  };
}

