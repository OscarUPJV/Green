const ELECTRICITY_MAPS_BASE_URL = "https://api.electricitymaps.com/v3";

async function requestElectricityMaps(path, searchParams) {
  if (!process.env.ELECTRICITYMAPS_API_KEY) {
    throw new Error("Missing required environment variable: ELECTRICITYMAPS_API_KEY");
  }

  const url = new URL(`${ELECTRICITY_MAPS_BASE_URL}${path}`);

  for (const [key, value] of Object.entries(searchParams)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  }

  const response = await fetch(url, {
    headers: {
      "auth-token": process.env.ELECTRICITYMAPS_API_KEY
    }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Electricity Maps request failed (${response.status}): ${body}`);
  }

  return response.json();
}

export async function getLatestCarbonIntensity(zone = process.env.ELECTRICITYMAPS_ZONE ?? "FR") {
  const data = await requestElectricityMaps("/carbon-intensity/latest", { zone });

  return {
    zone: data.zone ?? zone,
    datetime: data.datetime ?? null,
    updatedAt: data.updatedAt ?? null,
    carbonIntensity: data.carbonIntensity ?? null,
    emissionFactorType: data.emissionFactorType ?? null,
    isEstimated: data.isEstimated ?? null,
    estimationMethod: data.estimationMethod ?? null
  };
}

export async function getLatestPowerBreakdown(zone = process.env.ELECTRICITYMAPS_ZONE ?? "FR") {
  const data = await requestElectricityMaps("/power-breakdown/latest", {
    zone,
    temporalGranularity: "hourly"
  });

  return {
    zone: data.zone ?? zone,
    datetime: data.datetime ?? null,
    updatedAt: data.updatedAt ?? null,
    powerConsumptionTotal: data.powerConsumptionTotal ?? null,
    powerProductionTotal: data.powerProductionTotal ?? null,
    powerProductionBreakdown: data.powerProductionBreakdown ?? {},
    powerConsumptionBreakdown: data.powerConsumptionBreakdown ?? {},
    isEstimated: data.isEstimated ?? null,
    estimationMethod: data.estimationMethod ?? null
  };
}
