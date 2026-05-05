USE energy_weather_carbon;

ALTER TABLE indicateurs_meteo
  DROP CHECK indicateurs_meteo_chk_3,
  DROP CHECK indicateurs_meteo_chk_7,
  DROP CHECK indicateurs_meteo_chk_8;

UPDATE indicateurs_meteo
SET
  humidite_categorie = NULL,
  nebulosite_categorie = NULL,
  pluie_categorie = NULL;

ALTER TABLE indicateurs_meteo
  CHANGE humidite_categorie humidite_pourcentage TINYINT NULL,
  CHANGE nebulosite_categorie nebulosite_pourcentage TINYINT NULL,
  CHANGE pluie_categorie pluie_mm DECIMAL(4,1) NULL,
  ADD CONSTRAINT indicateurs_meteo_chk_humidite_pourcentage CHECK (humidite_pourcentage BETWEEN 0 AND 100),
  ADD CONSTRAINT indicateurs_meteo_chk_nebulosite_pourcentage CHECK (nebulosite_pourcentage BETWEEN 0 AND 100),
  ADD CONSTRAINT indicateurs_meteo_chk_pluie_mm CHECK (pluie_mm BETWEEN 0 AND 500);
