USE energy_weather_carbon;

UPDATE lieu
SET
  nom = 'Marseille',
  pays = 'FR',
  latitude = 43.29650,
  longitude = 5.36980,
  code_zone_electrique = 'FR'
WHERE nom = 'Creil' AND pays = 'FR';

INSERT INTO lieu (nom, pays, latitude, longitude, code_zone_electrique)
SELECT 'Marseille', 'FR', 43.29650, 5.36980, 'FR'
WHERE NOT EXISTS (
  SELECT 1
  FROM lieu
  WHERE nom = 'Marseille' AND pays = 'FR'
);
