# Architecture

## Vue generale

Le projet est separe en quatre parties :

- `backend` : API REST, appels aux APIs externes, transformations Green IT, stockage et correlations.
- `frontend` : dashboard web leger consommant uniquement le backend.
- `database` : scripts SQL MySQL.
- `docs` : documentation technique, Green IT et ADR.

## Flux de donnees

1. L'utilisateur declenche la collecte avec le bouton `Collecter`.
2. Le backend appelle OpenWeather pour recuperer la meteo locale de la ville selectionnee.
3. Le backend appelle Electricity Maps pour recuperer l'intensite carbone et la production electrique de la zone nationale `FR`.
4. Le backend appelle RTE Eco2Mix pour recuperer la demande electrique nationale francaise.
5. Les donnees sont transformees avant stockage : arrondis, categories et estimation de l'ensoleillement a partir de la nebulosite.
6. Les mesures sont horodatees avec le moment du clic sur `Collecter`, puis enregistrees dans MySQL.
7. Le frontend interroge le backend pour afficher les graphiques.
8. Le backend calcule les correlations a partir des mesures stockees.

## Principe important

Le frontend ne doit jamais appeler directement OpenWeather, Electricity Maps ou RTE. Les cles API restent uniquement cote backend.

Les donnees n'ont pas toutes la meme echelle geographique : la meteo est locale a la ville selectionnee, tandis que l'intensite carbone, la production electrique et la demande sont nationales pour la zone `FR`.
