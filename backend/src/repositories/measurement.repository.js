import { pool } from "../config/database.js";

export async function findOrCreateLocation({ city, country, latitude, longitude, electricityZone }) {
  const [existingRows] = await pool.execute(
    "SELECT id FROM lieu WHERE nom = ? AND pays = ? LIMIT 1",
    [city, country]
  );

  if (existingRows.length > 0) {
    return existingRows[0].id;
  }

  const [result] = await pool.execute(
    `INSERT INTO lieu (nom, pays, latitude, longitude, code_zone_electrique)
     VALUES (?, ?, ?, ?, ?)`,
    [city, country, latitude, longitude, electricityZone]
  );

  return result.insertId;
}

export async function createMeasurement({ locationId, dateTime, weatherIndicators, carbonIndicators }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [measurementResult] = await connection.execute(
      `INSERT INTO mesure (lieu_id, date_time)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP`,
      [locationId, dateTime]
    );

    const measurementId =
      measurementResult.insertId || (await findMeasurementId(connection, locationId, dateTime));

    await connection.execute("DELETE FROM indicateurs_meteo WHERE mesure_id = ?", [measurementId]);
    await connection.execute("DELETE FROM indicateurs_carbone WHERE mesure_id = ?", [measurementId]);

    await connection.execute(
      `INSERT INTO indicateurs_meteo (
        mesure_id,
        temperature_celsius,
        ressenti_celsius,
        humidite_categorie,
        pression_hpa,
        vitesse_vent_kmh,
        direction_vent,
        nebulosite_categorie,
        pluie_categorie
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        measurementId,
        weatherIndicators.temperature_celsius,
        weatherIndicators.ressenti_celsius,
        weatherIndicators.humidite_categorie,
        weatherIndicators.pression_hpa,
        weatherIndicators.vitesse_vent_kmh,
        weatherIndicators.direction_vent,
        weatherIndicators.nebulosite_categorie,
        weatherIndicators.pluie_categorie
      ]
    );

    await connection.execute(
      `INSERT INTO indicateurs_carbone (
        mesure_id,
        intensite_carbone_gco2_kwh,
        demande_energetique_mw,
        production_solaire_mw,
        production_eolienne_mw,
        production_hydraulique_mw,
        production_nucleaire_mw,
        production_gaz_mw,
        production_charbon_mw
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        measurementId,
        carbonIndicators.intensite_carbone_gco2_kwh,
        carbonIndicators.demande_energetique_mw,
        carbonIndicators.production_solaire_mw,
        carbonIndicators.production_eolienne_mw,
        carbonIndicators.production_hydraulique_mw,
        carbonIndicators.production_nucleaire_mw,
        carbonIndicators.production_gaz_mw,
        carbonIndicators.production_charbon_mw
      ]
    );

    await connection.commit();

    return measurementId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function findMeasurementId(connection, locationId, dateTime) {
  const [rows] = await connection.execute(
    "SELECT id FROM mesure WHERE lieu_id = ? AND date_time = ? LIMIT 1",
    [locationId, dateTime]
  );

  if (rows.length === 0) {
    throw new Error("Measurement insert/update did not return an id");
  }

  return rows[0].id;
}

export async function logCollection({ source, status, message }) {
  await pool.execute(
    "INSERT INTO collection_logs (source, status, message) VALUES (?, ?, ?)",
    [source, status, message]
  );
}

export async function findMeasurements(filters = {}) {
  const { city, from, to } = filters;
  const conditions = [];
  const params = [];

  if (city) {
    conditions.push("l.nom = ?");
    params.push(city);
  }

  if (from) {
    conditions.push("m.date_time >= ?");
    params.push(from);
  }

  if (to) {
    conditions.push("m.date_time <= ?");
    params.push(to);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows] = await pool.execute(
    `SELECT
      m.id AS measurement_id,
      m.date_time,
      l.nom AS city,
      l.pays AS country,
      l.code_zone_electrique AS electricity_zone,
      im.temperature_celsius,
      im.ressenti_celsius,
      im.humidite_categorie,
      im.pression_hpa,
      im.vitesse_vent_kmh,
      im.direction_vent,
      im.nebulosite_categorie,
      im.pluie_categorie,
      ic.intensite_carbone_gco2_kwh,
      ic.demande_energetique_mw,
      ic.production_solaire_mw,
      ic.production_eolienne_mw,
      ic.production_hydraulique_mw,
      ic.production_nucleaire_mw,
      ic.production_gaz_mw,
      ic.production_charbon_mw
    FROM mesure m
    INNER JOIN lieu l ON l.id = m.lieu_id
    LEFT JOIN indicateurs_meteo im ON im.mesure_id = m.id
    LEFT JOIN indicateurs_carbone ic ON ic.mesure_id = m.id
    ${whereClause}
    ORDER BY m.date_time ASC`,
    params
  );

  return rows;
}

export async function findWeatherMeasurements(filters = {}) {
  const rows = await findMeasurements(filters);

  return rows.map((row) => ({
    measurementId: row.measurement_id,
    dateTime: row.date_time,
    city: row.city,
    country: row.country,
    temperatureCelsius: row.temperature_celsius,
    feelsLikeCelsius: row.ressenti_celsius,
    humidityCategory: row.humidite_categorie,
    pressureHpa: row.pression_hpa,
    windSpeedKmh: row.vitesse_vent_kmh,
    windDirection: row.direction_vent,
    cloudinessCategory: row.nebulosite_categorie,
    rainCategory: row.pluie_categorie
  }));
}

export async function findCarbonMeasurements(filters = {}) {
  const rows = await findMeasurements(filters);

  return rows.map((row) => ({
    measurementId: row.measurement_id,
    dateTime: row.date_time,
    city: row.city,
    country: row.country,
    electricityZone: row.electricity_zone,
    carbonIntensityGco2Kwh: row.intensite_carbone_gco2_kwh,
    energyDemandMw: row.demande_energetique_mw,
    solarProductionMw: row.production_solaire_mw,
    windProductionMw: row.production_eolienne_mw,
    hydroProductionMw: row.production_hydraulique_mw,
    nuclearProductionMw: row.production_nucleaire_mw,
    gasProductionMw: row.production_gaz_mw,
    coalProductionMw: row.production_charbon_mw
  }));
}

export async function findDashboardMeasurements(filters = {}) {
  const rows = await findMeasurements(filters);

  return rows.map((row) => ({
    measurementId: row.measurement_id,
    dateTime: row.date_time,
    city: row.city,
    country: row.country,
    electricityZone: row.electricity_zone,
    weather: {
      temperatureCelsius: row.temperature_celsius,
      feelsLikeCelsius: row.ressenti_celsius,
      humidityCategory: row.humidite_categorie,
      pressureHpa: row.pression_hpa,
      windSpeedKmh: row.vitesse_vent_kmh,
      windDirection: row.direction_vent,
      cloudinessCategory: row.nebulosite_categorie,
      rainCategory: row.pluie_categorie
    },
    carbon: {
      carbonIntensityGco2Kwh: row.intensite_carbone_gco2_kwh,
      energyDemandMw: row.demande_energetique_mw,
      solarProductionMw: row.production_solaire_mw,
      windProductionMw: row.production_eolienne_mw,
      hydroProductionMw: row.production_hydraulique_mw,
      nuclearProductionMw: row.production_nucleaire_mw,
      gasProductionMw: row.production_gaz_mw,
      coalProductionMw: row.production_charbon_mw
    }
  }));
}
