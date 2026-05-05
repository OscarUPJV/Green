import { findDashboardMeasurements } from "../repositories/measurement.repository.js";

export async function calculateCorrelations(filters = {}) {
  const measurements = await findDashboardMeasurements(filters);

  const definitions = [
    {
      key: "temperatureCarbonIntensity",
      label: "Temperature / intensite carbone",
      getX: (measurement) => measurement.weather.temperatureCelsius,
      getY: (measurement) => measurement.carbon.carbonIntensityGco2Kwh
    },
    {
      key: "unfavorableWeatherCarbonIntensity",
      label: "Meteo defavorable / intensite carbone",
      getX: getUnfavorableWeatherScore,
      getY: (measurement) => measurement.carbon.carbonIntensityGco2Kwh
    },
    {
      key: "windSpeedWindProduction",
      label: "Vitesse du vent / production eolienne",
      getX: (measurement) => measurement.weather.windSpeedKmh,
      getY: (measurement) => measurement.carbon.windProductionMw
    },
    {
      key: "cloudinessSolarProduction",
      label: "Nuages / production solaire",
      getX: (measurement) => measurement.weather.cloudinessCategory,
      getY: (measurement) => measurement.carbon.solarProductionMw
    },
    {
      key: "gasCarbonIntensity",
      label: "Production gaz / intensite carbone",
      getX: (measurement) => measurement.carbon.gasProductionMw,
      getY: (measurement) => measurement.carbon.carbonIntensityGco2Kwh
    },
    {
      key: "energyDemandCarbonIntensity",
      label: "Demande energetique / intensite carbone",
      getX: (measurement) => measurement.carbon.energyDemandMw,
      getY: (measurement) => measurement.carbon.carbonIntensityGco2Kwh
    },
    {
      key: "temperatureEnergyDemand",
      label: "Temperature / demande energetique",
      getX: (measurement) => measurement.weather.temperatureCelsius,
      getY: (measurement) => measurement.carbon.energyDemandMw
    }
  ];

  return {
    count: measurements.length,
    correlations: Object.fromEntries(
      definitions.map((definition) => [
        definition.key,
        buildCorrelationResult(
          definition.key,
          buildPairs(measurements, definition.getX, definition.getY),
          definition.label
        )
      ])
    )
  };
}

function buildPairs(measurements, getX, getY) {
  return measurements
    .map((measurement) => ({
      x: getX(measurement),
      y: getY(measurement)
    }))
    .filter(({ x, y }) => Number.isFinite(Number(x)) && Number.isFinite(Number(y)))
    .map(({ x, y }) => ({ x: Number(x), y: Number(y) }));
}

function buildCorrelationResult(key, pairs, label) {
  const coefficient = pearson(pairs);

  return {
    key,
    label,
    points: pairs.length,
    coefficient,
    interpretation: interpretPearson(coefficient)
  };
}

function pearson(pairs) {
  if (pairs.length < 2) {
    return null;
  }

  const n = pairs.length;
  const sumX = pairs.reduce((sum, pair) => sum + pair.x, 0);
  const sumY = pairs.reduce((sum, pair) => sum + pair.y, 0);
  const sumXY = pairs.reduce((sum, pair) => sum + pair.x * pair.y, 0);
  const sumX2 = pairs.reduce((sum, pair) => sum + pair.x ** 2, 0);
  const sumY2 = pairs.reduce((sum, pair) => sum + pair.y ** 2, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX ** 2) * (n * sumY2 - sumY ** 2));

  if (denominator === 0) {
    return null;
  }

  return Number((numerator / denominator).toFixed(4));
}

function interpretPearson(coefficient) {
  if (coefficient === null) {
    return "Donnees insuffisantes ou valeurs constantes";
  }

  const absolute = Math.abs(coefficient);

  if (absolute >= 0.8) {
    return coefficient > 0 ? "Correlation positive forte" : "Correlation negative forte";
  }

  if (absolute >= 0.5) {
    return coefficient > 0 ? "Correlation positive moderee" : "Correlation negative moderee";
  }

  if (absolute >= 0.2) {
    return coefficient > 0 ? "Correlation positive faible" : "Correlation negative faible";
  }

  return "Pas de relation lineaire evidente";
}

function getUnfavorableWeatherScore(measurement) {
  const weather = measurement.weather;

  const humidity = weather.humidityCategory ?? 0;
  const cloudiness = weather.cloudinessCategory ?? 0;
  const rain = weather.rainCategory ?? 0;
  const wind = weather.windSpeedKmh === null ? 0 : Math.min(Math.floor(weather.windSpeedKmh / 20), 4);

  return humidity + cloudiness + rain + wind;
}
