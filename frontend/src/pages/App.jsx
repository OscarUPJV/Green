import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock3,
  Database,
  Factory,
  MapPin,
  RefreshCw,
  Table2,
  Thermometer,
  Wind,
  Zap
} from "lucide-react";
import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { collectMeasurement, getCorrelations, getDashboard } from "../services/api.js";

const DEFAULT_FILTERS = {
  city: "Amiens",
  zone: "FR"
};

const AVAILABLE_CITIES = ["Amiens", "Marseille", "Paris"];

export function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [dashboard, setDashboard] = useState([]);
  const [correlations, setCorrelations] = useState(null);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [route, setRoute] = useState(getCurrentRoute());
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const queryFilters = useMemo(
    () => ({
      city: filters.city
    }),
    [filters.city]
  );

  useEffect(() => {
    function syncRoute() {
      setRoute(getCurrentRoute());
    }

    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  async function loadData() {
    setStatus("loading");
    setMessage("");

    try {
      const [dashboardResponse, correlationsResponse] = await Promise.all([
        getDashboard(queryFilters),
        getCorrelations(queryFilters)
      ]);

      setDashboard(dashboardResponse.data);
      setCorrelations(correlationsResponse.correlations);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  }

  async function handleCollect() {
    setStatus("collecting");
    setMessage("");

    try {
      await collectMeasurement({ city: filters.city, zone: filters.zone });
      await loadData();
      setMessage("Mesure collectee et stockee.");
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadData();
  }, [filters.city]);

  const chartData = dashboard.map((item) => ({
    time: formatTime(item.dateTime),
    dateTime: item.dateTime,
    temperature: item.weather.temperatureCelsius,
    feelsLike: item.weather.feelsLikeCelsius,
    carbon: item.carbon.carbonIntensityGco2Kwh,
    energyDemand: item.carbon.energyDemandMw,
    solar: item.carbon.solarProductionMw,
    wind: item.carbon.windProductionMw,
    nuclear: item.carbon.nuclearProductionMw,
    gas: item.carbon.gasProductionMw
  }));

  const dailyGroups = useMemo(() => buildDailyGroups(dashboard), [dashboard]);

  useEffect(() => {
    if (!dailyGroups.length) {
      setSelectedDayIndex(0);
      return;
    }

    setSelectedDayIndex((currentIndex) => Math.min(currentIndex, dailyGroups.length - 1));
  }, [dailyGroups]);

  const latest = dashboard.at(-1);
  const tempCarbon = correlations?.temperatureCarbonIntensity;
  const correlationItems = Object.values(correlations ?? {});
  const selectedDayGroup = dailyGroups[selectedDayIndex] ?? null;

  return route === "details" ? (
    <DetailsPage
      filters={filters}
      setFilters={setFilters}
      status={status}
      message={message}
      onLoad={loadData}
      dailyGroups={dailyGroups}
      selectedDayIndex={selectedDayIndex}
      setSelectedDayIndex={setSelectedDayIndex}
      selectedDayGroup={selectedDayGroup}
    />
  ) : (
    <DashboardPage
      filters={filters}
      setFilters={setFilters}
      status={status}
      message={message}
      onLoad={loadData}
      onCollect={handleCollect}
      latest={latest}
      dashboard={dashboard}
      chartData={chartData}
      correlationItems={correlationItems}
      tempCarbon={tempCarbon}
    />
  );
}

function DashboardPage({
  filters,
  setFilters,
  status,
  message,
  onLoad,
  onCollect,
  latest,
  dashboard,
  chartData,
  correlationItems,
  tempCarbon
}) {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Green IT dashboard</p>
          <h1>Meteo, energie et carbone</h1>
        </div>
        <div className="topbar-actions">
          <a className="icon-button" href="#/details">
            <Table2 size={18} />
            <span>Plus de details</span>
          </a>
          <button className="icon-button primary" onClick={onCollect} disabled={status === "collecting"}>
            <RefreshCw size={18} />
            <span>{status === "collecting" ? "Collecte..." : "Collecter"}</span>
          </button>
        </div>
      </header>

      <CitySelector selectedCity={filters.city} onSelectCity={(city) => setFilters({ ...filters, city })} />

      {message && <p className={`notice ${status === "error" ? "error" : "success"}`}>{message}</p>}

      <section className="metrics" aria-label="Indicateurs">
        <Metric icon={Database} label="Mesures" value={dashboard.length} />
        <Metric icon={MapPin} label="Ville" value={latest?.city ?? filters.city} />
        <Metric
          icon={Thermometer}
          label="Temperature"
          value={latest ? `${latest.weather.temperatureCelsius} deg C` : "-"}
        />
        <Metric
          icon={Zap}
          label="Carbone"
          value={latest ? `${latest.carbon.carbonIntensityGco2Kwh} gCO2/kWh` : "-"}
        />
        <Metric icon={Activity} label="Correlation" value={formatCoefficient(tempCarbon?.coefficient)} />
        <Metric
          icon={Factory}
          label="Demande"
          value={latest?.carbon.energyDemandMw ? `${latest.carbon.energyDemandMw} MW` : "-"}
        />
        <Metric
          icon={Wind}
          label="Vent"
          value={
            latest
              ? `${latest.weather.windSpeedKmh} km/h - ${formatWindDirection(latest.weather.windDirection)}`
              : "-"
          }
        />
        <Metric icon={Clock3} label="Derniere mesure" value={latest ? formatTime(latest.dateTime) : "-"} />
      </section>

      <section className="chart-grid">
        <ChartPanel
          icon={BarChart3}
          title="Temperature locale et carbone national"
          subtitle={`Temperature mesuree a ${filters.city} ; intensite carbone de la zone electrique ${filters.zone}.`}
        >
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis width={42} />
              <Tooltip />
              <Legend verticalAlign="top" height={36} />
              <Line type="monotone" dataKey="temperature" name="Temperature deg C" stroke="#d14d2f" />
              <Line type="monotone" dataKey="feelsLike" name="Ressenti deg C" stroke="#e07b39" />
              <Line type="monotone" dataKey="carbon" name="gCO2/kWh" stroke="#287a54" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel
          icon={Factory}
          title="Production electrique nationale"
          subtitle={`Mix electrique et demande pour la zone electrique ${filters.zone}.`}
        >
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis width={58} />
              <Tooltip />
              <Legend verticalAlign="top" height={36} />
              <Line type="monotone" dataKey="solar" name="Solaire MW" stroke="#d9a21b" strokeWidth={2} />
              <Line type="monotone" dataKey="wind" name="Eolien MW" stroke="#2f6dd1" strokeWidth={2} />
              <Line type="monotone" dataKey="nuclear" name="Nucleaire MW" stroke="#7b4cc2" strokeWidth={2} />
              <Line type="monotone" dataKey="gas" name="Gaz MW" stroke="#b4552b" strokeWidth={2} />
              <Line type="monotone" dataKey="energyDemand" name="Demande MW" stroke="#236547" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </section>

      <section className="correlations">
        {correlationItems.map((item) => (
          <CorrelationItem key={item.key} item={item} />
        ))}
      </section>
    </main>
  );
}

function DetailsPage({
  filters,
  setFilters,
  status,
  message,
  onLoad,
  dailyGroups,
  selectedDayIndex,
  setSelectedDayIndex,
  selectedDayGroup
}) {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Green IT dashboard</p>
          <h1>Details des mesures</h1>
        </div>
        <a className="icon-button" href="#">
          <ArrowLeft size={18} />
          <span>Retour au dashboard</span>
        </a>
      </header>

      <CitySelector selectedCity={filters.city} onSelectCity={(city) => setFilters({ ...filters, city })} />

      {message && <p className={`notice ${status === "error" ? "error" : "success"}`}>{message}</p>}

      <section className="details-toolbar">
        <div>
          <p className="eyebrow">Pagination journaliere</p>
          <h2 className="details-day-title">{selectedDayGroup ? selectedDayGroup.label : "Aucune journee"}</h2>
        </div>
        <div className="pager">
          <button
            className="icon-button"
            onClick={() => setSelectedDayIndex((value) => Math.max(value - 1, 0))}
            disabled={selectedDayIndex <= 0}
          >
            <ArrowLeft size={18} />
            <span>Jour precedent</span>
          </button>
          <span className="pager-status">
            {dailyGroups.length ? `${selectedDayIndex + 1} / ${dailyGroups.length}` : "0 / 0"}
          </span>
          <button
            className="icon-button"
            onClick={() => setSelectedDayIndex((value) => Math.min(value + 1, dailyGroups.length - 1))}
            disabled={!dailyGroups.length || selectedDayIndex >= dailyGroups.length - 1}
          >
            <span>Jour suivant</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <section className="panel table-panel">
        <div className="panel-title">
          <Database size={18} />
          <h2>
            {selectedDayGroup
              ? `${selectedDayGroup.items.length} mesure${selectedDayGroup.items.length > 1 ? "s" : ""} pour ${selectedDayGroup.label}`
              : "Aucune mesure"}
          </h2>
        </div>
        <div className="table-wrapper">
          <table className="measure-table">
            <thead>
              <tr>
                <th>Heure</th>
                <th>Ville</th>
                <th>Temp</th>
                <th>Ressenti</th>
                <th>Humidite</th>
                <th>Ensoleillement</th>
                <th>Pluie</th>
                <th>Pression</th>
                <th>Vent</th>
                <th>Direction</th>
              </tr>
            </thead>
            <tbody>
              {selectedDayGroup?.items.length ? (
                selectedDayGroup.items.map((item) => (
                  <tr key={item.measurementId}>
                    <td>{formatHour(item.dateTime)}</td>
                    <td>{item.city}</td>
                    <td>{item.weather.temperatureCelsius ?? "-"} deg C</td>
                    <td>{item.weather.feelsLikeCelsius ?? "-"} deg C</td>
                    <td>{formatHumidityCategory(item.weather.humidityCategory)}</td>
                    <td>{formatSunlightFromCloudiness(item.weather.cloudinessCategory)}</td>
                    <td>{formatRainCategory(item.weather.rainCategory)}</td>
                    <td>{item.weather.pressureHpa ?? "-"} hPa</td>
                    <td>{item.weather.windSpeedKmh ?? "-"} km/h</td>
                    <td>{formatWindDirection(item.weather.windDirection)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="empty-table">
                    Aucune mesure pour cette journee.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function CitySelector({ selectedCity, onSelectCity }) {
  return (
    <section className="city-selector" aria-label="Choix de la ville">
      {AVAILABLE_CITIES.map((city) => (
        <button
          key={city}
          type="button"
          className={`city-button ${selectedCity === city ? "active" : ""}`}
          onClick={() => onSelectCity(city)}
        >
          {city}
        </button>
      ))}
    </section>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <article className="metric">
      <Icon size={20} />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function ChartPanel({ icon: Icon, title, subtitle, children }) {
  return (
    <section className="panel">
      <header className="panel-header">
        <div className="panel-title">
          <Icon size={18} />
          <h2>{title}</h2>
        </div>
        {subtitle && <p className="panel-subtitle">{subtitle}</p>}
      </header>
      {children}
    </section>
  );
}

function CorrelationItem({ item }) {
  return (
    <article className="correlation">
      <h2>{item?.label ?? "Correlation"}</h2>
      <strong>{formatCoefficient(item?.coefficient)}</strong>
      <span>{item?.points ?? 0} points</span>
      <p>{item?.interpretation ?? "Aucune donnee"}</p>
    </article>
  );
}

function getCurrentRoute() {
  return window.location.hash === "#/details" ? "details" : "dashboard";
}

function buildDailyGroups(items) {
  const groups = new Map();

  const sortedItems = [...items].sort((left, right) => new Date(right.dateTime) - new Date(left.dateTime));

  for (const item of sortedItems) {
    const key = formatDateKey(item.dateTime);

    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: formatDayLabel(item.dateTime),
        items: []
      });
    }

    groups.get(key).items.push(item);
  }

  return Array.from(groups.values());
}

function formatDateKey(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDayLabel(value) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

function formatTime(value) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatHour(value) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatCoefficient(value) {
  return value === null || value === undefined ? "-" : value;
}

function formatWindDirection(value) {
  const directions = ["Nord", "Nord-Est", "Est", "Sud-Est", "Sud", "Sud-Ouest", "Ouest", "Nord-Ouest"];
  return directions[value] ?? "-";
}

function formatHumidityCategory(value) {
  const labels = ["Air sec", "Humidite normale", "Humide", "Tres humide"];
  return labels[value] ?? "-";
}

function formatSunlightFromCloudiness(value) {
  const labels = ["Fort", "Bon", "Moyen", "Faible", "Tres faible"];
  return labels[value] ?? "-";
}

function formatRainCategory(value) {
  const labels = ["Aucune", "Faible", "Moderee", "Forte", "Tres forte"];
  return labels[value] ?? "-";
}
