# Architecture

## Vue generale

Le projet est separe en quatre parties :

- `backend` : API REST, appels aux APIs externes, transformations Green IT, stockage et correlations.
- `frontend` : dashboard web leger consommant uniquement le backend.
- `database` : scripts SQL MySQL.
- `docs` : documentation technique, Green IT et ADR.

## Flux de donnees

1. Le backend appelle OpenWeather pour recuperer la meteo d'une ville.
2. Le backend appelle Electricity Maps pour recuperer les donnees carbone/energie de la zone `FR`.
3. Les donnees sont transformees avant stockage : arrondis, categories et estimation de l'ensoleillement a partir de la nebulosite.
4. Les mesures sont horodatees avec le moment du clic sur `Collecter`, puis enregistrees dans MySQL.
5. Le frontend interroge le backend pour afficher les graphiques.
6. Le backend calcule les correlations a partir des mesures stockees.

## Principe important

Le frontend ne doit jamais appeler directement OpenWeather ou Electricity Maps. Les cles API restent uniquement cote backend.
