USE energy_weather_carbon;

ALTER TABLE indicateurs_meteo
  DROP CHECK indicateurs_meteo_chk_humidite_pourcentage,
  DROP CHECK indicateurs_meteo_chk_nebulosite_pourcentage,
  DROP CHECK indicateurs_meteo_chk_pluie_mm;

UPDATE indicateurs_meteo
SET
  humidite_pourcentage = CASE
    WHEN humidite_pourcentage IS NULL THEN NULL
    WHEN humidite_pourcentage < 40 THEN 0
    WHEN humidite_pourcentage < 60 THEN 1
    WHEN humidite_pourcentage < 80 THEN 2
    ELSE 3
  END,
  nebulosite_pourcentage = CASE
    WHEN nebulosite_pourcentage IS NULL THEN NULL
    WHEN nebulosite_pourcentage < 10 THEN 0
    WHEN nebulosite_pourcentage < 40 THEN 1
    WHEN nebulosite_pourcentage < 70 THEN 2
    WHEN nebulosite_pourcentage < 90 THEN 3
    ELSE 4
  END,
  pluie_mm = CASE
    WHEN pluie_mm IS NULL OR pluie_mm <= 0 THEN 0
    WHEN pluie_mm < 1 THEN 1
    WHEN pluie_mm < 4 THEN 2
    WHEN pluie_mm < 10 THEN 3
    ELSE 4
  END;

ALTER TABLE indicateurs_meteo
  CHANGE humidite_pourcentage humidite_categorie TINYINT NULL,
  CHANGE nebulosite_pourcentage nebulosite_categorie TINYINT NULL,
  CHANGE pluie_mm pluie_categorie TINYINT NULL,
  ADD CONSTRAINT indicateurs_meteo_chk_humidite_categorie CHECK (humidite_categorie BETWEEN 0 AND 3),
  ADD CONSTRAINT indicateurs_meteo_chk_nebulosite_categorie CHECK (nebulosite_categorie BETWEEN 0 AND 4),
  ADD CONSTRAINT indicateurs_meteo_chk_pluie_categorie CHECK (pluie_categorie BETWEEN 0 AND 4);
