export function roundTemperature(value) {
  return toRoundedInteger(value);
}

export function convertWindSpeedToKmh(speedMs) {
  if (speedMs === null || speedMs === undefined) {
    return null;
  }

  return Math.round(Number(speedMs) * 3.6);
}

export function categorizeWindDirection(degrees) {
  if (degrees === null || degrees === undefined) {
    return null;
  }

  const normalized = ((Number(degrees) % 360) + 360) % 360;
  return Math.round(normalized / 45) % 8;
}

export function roundCarbonIntensity(value) {
  return toRoundedInteger(value);
}

export function categorizeHumidity(humidityPercent) {
  if (humidityPercent === null || humidityPercent === undefined) {
    return null;
  }

  const humidity = Number(humidityPercent);

  if (humidity < 40) return 0;
  if (humidity < 60) return 1;
  if (humidity < 80) return 2;
  return 3;
}

export function categorizeCloudiness(cloudinessPercent) {
  if (cloudinessPercent === null || cloudinessPercent === undefined) {
    return null;
  }

  const cloudiness = Number(cloudinessPercent);

  if (cloudiness < 10) return 0;
  if (cloudiness < 40) return 1;
  if (cloudiness < 70) return 2;
  if (cloudiness < 90) return 3;
  return 4;
}

export function categorizeRain(rainMm) {
  if (rainMm === null || rainMm === undefined) {
    return 0;
  }

  const rain = Number(rainMm);

  if (rain <= 0) return 0;
  if (rain < 1) return 1;
  if (rain < 4) return 2;
  if (rain < 10) return 3;
  return 4;
}

export function transformWeatherData(weatherResponse) {
  const weather = weatherResponse.weather;

  return {
    temperature_celsius: roundTemperature(weather.temperatureCelsius),
    ressenti_celsius: roundTemperature(weather.feelsLikeCelsius),
    humidite_categorie: categorizeHumidity(weather.humidityPercent),
    pression_hpa: toRoundedInteger(weather.pressureHpa),
    vitesse_vent_kmh: convertWindSpeedToKmh(weather.windSpeedMs),
    direction_vent: categorizeWindDirection(weather.windDirectionDegrees),
    nebulosite_categorie: categorizeCloudiness(weather.cloudinessPercent),
    pluie_categorie: categorizeRain(weather.rainOneHourMm)
  };
}

export function transformCarbonData(carbonResponse, powerBreakdownResponse = null, rteDemandResponse = null) {
  const production = powerBreakdownResponse?.powerProductionBreakdown ?? {};

  return {
    intensite_carbone_gco2_kwh: roundCarbonIntensity(carbonResponse.carbonIntensity),
    demande_energetique_mw: toRoundedInteger(rteDemandResponse?.energyDemandMw),
    production_solaire_mw: toRoundedInteger(production.solar),
    production_eolienne_mw: toRoundedInteger(production.wind),
    production_hydraulique_mw: toRoundedInteger(production.hydro),
    production_nucleaire_mw: toRoundedInteger(production.nuclear),
    production_gaz_mw: toRoundedInteger(production.gas),
    production_charbon_mw: toRoundedInteger(production.coal)
  };
}

function toRoundedInteger(value) {
  if (value === null || value === undefined) {
    return null;
  }

  return Math.round(Number(value));
}
