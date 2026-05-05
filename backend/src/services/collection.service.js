import {
  createMeasurement,
  findOrCreateLocation,
  logCollection
} from "../repositories/measurement.repository.js";
import { getLatestCarbonIntensity, getLatestPowerBreakdown } from "./electricityMaps.service.js";
import { getCurrentWeather } from "./openWeather.service.js";
import { transformCarbonData, transformWeatherData } from "../utils/greenTransformers.js";
import { getLatestEnergyDemand } from "./rte.service.js";

export async function collectMeasurement({ city = "Amiens", zone = process.env.ELECTRICITYMAPS_ZONE ?? "FR" }) {
  try {
    const collectedAt = new Date();
    const [weatherResponse, carbonResponse, powerBreakdownResponse, rteDemandResponse] = await Promise.all([
      getCurrentWeather(city),
      getLatestCarbonIntensity(zone),
      getOptionalPowerBreakdown(zone),
      getLatestEnergyDemand()
    ]);

    const locationId = await findOrCreateLocation({
      city: weatherResponse.city,
      country: weatherResponse.country,
      latitude: weatherResponse.coordinates.latitude,
      longitude: weatherResponse.coordinates.longitude,
      electricityZone: zone
    });

    const weatherIndicators = transformWeatherData(weatherResponse);
    const carbonIndicators = transformCarbonData(carbonResponse, powerBreakdownResponse, rteDemandResponse);

    const measurementId = await createMeasurement({
      locationId,
      dateTime: collectedAt,
      weatherIndicators,
      carbonIndicators
    });

    await logCollection({
      source: "collection",
      status: "success",
      message: `Collected ${weatherResponse.city}/${zone} measurement ${measurementId}`
    });

    return {
      measurementId,
      city: weatherResponse.city,
      country: weatherResponse.country,
      zone,
      dateTime: collectedAt.toISOString(),
      weather: weatherIndicators,
      carbon: carbonIndicators,
      rawMetadata: {
        weatherDescription: weatherResponse.weather.description,
        weatherCollectedAt: weatherResponse.collectedAt,
        electricityMapsDateTime: carbonResponse.datetime,
        electricityMapsEstimated: carbonResponse.isEstimated,
        electricityMapsEstimationMethod: carbonResponse.estimationMethod,
        powerBreakdownAvailable: Boolean(powerBreakdownResponse),
        rteDemandSource: rteDemandResponse.source,
        rteDemandDateTime: rteDemandResponse.dateTime
      }
    };
  } catch (error) {
    await logCollection({
      source: "collection",
      status: "error",
      message: error.message
    });

    throw error;
  }
}

async function getOptionalPowerBreakdown(zone) {
  try {
    return await getLatestPowerBreakdown(zone);
  } catch (error) {
    await logCollection({
      source: "electricitymaps-power-breakdown",
      status: "warning",
      message: error.message
    });

    return null;
  }
}
