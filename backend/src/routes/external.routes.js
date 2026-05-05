import { Router } from "express";
import { getLatestCarbonIntensity } from "../services/electricityMaps.service.js";
import { getCurrentWeather } from "../services/openWeather.service.js";

export const externalRouter = Router();

externalRouter.get("/weather", async (req, res) => {
  try {
    const city = req.query.city?.toString() || "Amiens";
    const weather = await getCurrentWeather(city);
    res.json(weather);
  } catch (error) {
    res.status(502).json({
      status: "error",
      source: "openweather",
      message: error.message
    });
  }
});

externalRouter.get("/carbon", async (req, res) => {
  try {
    const zone = req.query.zone?.toString() || process.env.ELECTRICITYMAPS_ZONE || "FR";
    const carbon = await getLatestCarbonIntensity(zone);
    res.json(carbon);
  } catch (error) {
    res.status(502).json({
      status: "error",
      source: "electricitymaps",
      message: error.message
    });
  }
});

