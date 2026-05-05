const OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";

export async function getCurrentWeather(city = "Amiens") {
  if (!process.env.OPENWEATHER_API_KEY) {
    throw new Error("Missing required environment variable: OPENWEATHER_API_KEY");
  }

  const url = new URL(`${OPENWEATHER_BASE_URL}/weather`);
  url.searchParams.set("q", `${city},fr`);
  url.searchParams.set("appid", process.env.OPENWEATHER_API_KEY);
  url.searchParams.set("units", "metric");
  url.searchParams.set("lang", "fr");

  const response = await fetch(url);

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenWeather request failed (${response.status}): ${body}`);
  }

  const data = await response.json();

  return {
    city: data.name,
    country: data.sys?.country,
    collectedAt: new Date().toISOString(),
    weather: {
      description: data.weather?.[0]?.description ?? null,
      temperatureCelsius: data.main?.temp ?? null,
      feelsLikeCelsius: data.main?.feels_like ?? null,
      humidityPercent: data.main?.humidity ?? null,
      pressureHpa: data.main?.pressure ?? null,
      windSpeedMs: data.wind?.speed ?? null,
      windDirectionDegrees: data.wind?.deg ?? null,
      cloudinessPercent: data.clouds?.all ?? null,
      rainOneHourMm: data.rain?.["1h"] ?? 0
    },
    coordinates: {
      latitude: data.coord?.lat ?? null,
      longitude: data.coord?.lon ?? null
    }
  };
}

