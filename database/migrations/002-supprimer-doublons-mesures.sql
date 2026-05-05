USE energy_weather_carbon;

CREATE TEMPORARY TABLE mesures_a_supprimer AS
SELECT m.id
FROM mesure m
INNER JOIN (
  SELECT lieu_id, date_time, MAX(id) AS id_a_garder
  FROM mesure
  GROUP BY lieu_id, date_time
  HAVING COUNT(*) > 1
) doublons
  ON doublons.lieu_id = m.lieu_id
  AND doublons.date_time = m.date_time
  AND doublons.id_a_garder <> m.id;

DELETE im
FROM indicateurs_meteo im
INNER JOIN mesures_a_supprimer mas ON mas.id = im.mesure_id;

DELETE ic
FROM indicateurs_carbone ic
INNER JOIN mesures_a_supprimer mas ON mas.id = ic.mesure_id;

DELETE m
FROM mesure m
INNER JOIN mesures_a_supprimer mas ON mas.id = m.id;

DROP TEMPORARY TABLE mesures_a_supprimer;

ALTER TABLE mesure
  ADD UNIQUE KEY uk_mesure_lieu_date_time (lieu_id, date_time);
