const RTE_ECO2MIX_URL =
  process.env.RTE_ECO2MIX_URL ??
  "https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-national-tr/records";

export async function getLatestEnergyDemand() {
  const url = new URL(RTE_ECO2MIX_URL);
  url.searchParams.set("limit", process.env.RTE_ECO2MIX_LIMIT ?? "96");
  url.searchParams.set("order_by", "date_heure desc");

  const response = await fetch(url);

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`RTE request failed (${response.status}): ${body}`);
  }

  const data = await response.json();
  const records = Array.isArray(data.results) ? data.results : [];

  if (records.length === 0) {
    throw new Error("RTE request returned no records");
  }

  const latestActual = records.find((record) => record.consommation !== null && record.consommation !== undefined);

  if (latestActual) {
    return {
      source: "consommation",
      dateTime: latestActual.date_heure ?? null,
      energyDemandMw: toRoundedInteger(latestActual.consommation)
    };
  }

  const latestForecast = records.find(
    (record) =>
      (record.prevision_j !== null && record.prevision_j !== undefined) ||
      (record.prevision_j1 !== null && record.prevision_j1 !== undefined)
  );

  if (latestForecast) {
    const forecastValue =
      latestForecast.prevision_j !== null && latestForecast.prevision_j !== undefined
        ? latestForecast.prevision_j
        : latestForecast.prevision_j1;

    return {
      source:
        latestForecast.prevision_j !== null && latestForecast.prevision_j !== undefined ? "prevision_j" : "prevision_j1",
      dateTime: latestForecast.date_heure ?? null,
      energyDemandMw: toRoundedInteger(forecastValue)
    };
  }

  throw new Error("RTE request returned no usable demand value");
}

function toRoundedInteger(value) {
  if (value === null || value === undefined) {
    return null;
  }

  return Math.round(Number(value));
}
