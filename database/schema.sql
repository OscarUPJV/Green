CREATE DATABASE IF NOT EXISTS energy_weather_carbon
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE energy_weather_carbon;

CREATE TABLE IF NOT EXISTS lieu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  pays VARCHAR(10) NOT NULL,
  latitude DECIMAL(8,5) NOT NULL,
  longitude DECIMAL(8,5) NOT NULL,
  code_zone_electrique VARCHAR(10) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_lieu_nom_pays (nom, pays)
);

CREATE TABLE IF NOT EXISTS mesure (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lieu_id INT NOT NULL,
  date_time DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lieu_id) REFERENCES lieu(id),
  UNIQUE KEY uk_mesure_lieu_date_time (lieu_id, date_time),
  INDEX idx_mesure_date_time (date_time),
  INDEX idx_mesure_lieu_date (lieu_id, date_time)
);

CREATE TABLE IF NOT EXISTS indicateurs_meteo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mesure_id INT NOT NULL,
  temperature_celsius TINYINT,
  ressenti_celsius TINYINT,
  humidite_categorie TINYINT,
  pression_hpa SMALLINT,
  vitesse_vent_kmh SMALLINT,
  direction_vent TINYINT,
  nebulosite_categorie TINYINT,
  pluie_categorie TINYINT,
  FOREIGN KEY (mesure_id) REFERENCES mesure(id) ON DELETE CASCADE,
  CHECK (temperature_celsius BETWEEN -50 AND 50),
  CHECK (ressenti_celsius BETWEEN -60 AND 60),
  CHECK (humidite_categorie BETWEEN 0 AND 3),
  CHECK (pression_hpa BETWEEN 900 AND 1100),
  CHECK (vitesse_vent_kmh BETWEEN 0 AND 250),
  CHECK (direction_vent BETWEEN 0 AND 7),
  CHECK (nebulosite_categorie BETWEEN 0 AND 4),
  CHECK (pluie_categorie BETWEEN 0 AND 4)
);

CREATE TABLE IF NOT EXISTS indicateurs_carbone (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mesure_id INT NOT NULL,
  intensite_carbone_gco2_kwh SMALLINT NOT NULL,
  demande_energetique_mw INT NULL,
  production_solaire_mw INT NULL,
  production_eolienne_mw INT NULL,
  production_hydraulique_mw INT NULL,
  production_nucleaire_mw INT NULL,
  production_gaz_mw INT NULL,
  production_charbon_mw INT NULL,
  FOREIGN KEY (mesure_id) REFERENCES mesure(id) ON DELETE CASCADE,
  CHECK (intensite_carbone_gco2_kwh BETWEEN 0 AND 1000),
  CHECK (demande_energetique_mw IS NULL OR demande_energetique_mw >= 0),
  CHECK (production_solaire_mw IS NULL OR production_solaire_mw >= 0),
  CHECK (production_eolienne_mw IS NULL OR production_eolienne_mw >= 0),
  CHECK (production_hydraulique_mw IS NULL OR production_hydraulique_mw >= 0),
  CHECK (production_nucleaire_mw IS NULL OR production_nucleaire_mw >= 0),
  CHECK (production_gaz_mw IS NULL OR production_gaz_mw >= 0),
  CHECK (production_charbon_mw IS NULL OR production_charbon_mw >= 0)
);

CREATE TABLE IF NOT EXISTS collection_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  source VARCHAR(50) NOT NULL,
  collected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) NOT NULL,
  message TEXT
);

INSERT INTO lieu (nom, pays, latitude, longitude, code_zone_electrique)
VALUES
  ('Amiens', 'FR', 49.89410, 2.29580, 'FR'),
  ('Marseille', 'FR', 43.29650, 5.36980, 'FR'),
  ('Paris', 'FR', 48.85660, 2.35220, 'FR')
ON DUPLICATE KEY UPDATE
  latitude = VALUES(latitude),
  longitude = VALUES(longitude),
  code_zone_electrique = VALUES(code_zone_electrique);
