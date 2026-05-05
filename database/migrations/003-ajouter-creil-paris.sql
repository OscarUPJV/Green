USE energy_weather_carbon;

INSERT INTO lieu (nom, pays, latitude, longitude, code_zone_electrique)
VALUES
  ('Marseille', 'FR', 43.29650, 5.36980, 'FR'),
  ('Paris', 'FR', 48.85660, 2.35220, 'FR')
ON DUPLICATE KEY UPDATE
  latitude = VALUES(latitude),
  longitude = VALUES(longitude),
  code_zone_electrique = VALUES(code_zone_electrique);
