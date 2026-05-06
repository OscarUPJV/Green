# Dashboard meteo-energie-carbone

Application web de suivi meteo, energie et carbone dans une demarche Green IT.

Le projet collecte des donnees meteo pour des villes francaises via OpenWeather, des donnees carbone et production electrique pour la zone `FR` via Electricity Maps, et la demande electrique nationale via RTE Eco2Mix. Les donnees sont reduites a une precision utile, stockees dans MySQL, puis affichees sous forme de series temporelles et de correlations.

## Objectifs

- Collecter des donnees meteo depuis OpenWeather.
- Collecter l'intensite carbone et certaines productions electriques depuis Electricity Maps.
- Collecter la demande electrique nationale depuis RTE Eco2Mix.
- Stocker les mesures dans une base MySQL.
- Afficher un dashboard web leger.
- Visualiser les donnees sous forme de graphiques temporels.
- Calculer des correlations simples, notamment temperature / intensite carbone.
- Documenter les choix techniques avec des ADR.

## Structure

```text
energy-weather-carbon-dashboard/
|-- backend/
|   `-- src/
|       |-- config/
|       |-- repositories/
|       |-- routes/
|       |-- services/
|       `-- utils/
|-- frontend/
|   `-- src/
|       |-- pages/
|       `-- services/
|-- database/
|   |-- migrations/
|   `-- schema.sql
|-- docs/
|   |-- architecture.md
|   |-- base-donnees.md
|   |-- green-it.md
|   |-- modele-domaine.md
|   `-- adr/
`-- README.md
```

## APIs utilisees

- OpenWeather : donnees meteo par ville.
- Electricity Maps : intensite carbone et production electrique pour la zone `FR`.
- RTE Eco2Mix : demande electrique nationale francaise.

Les cles API doivent rester dans un fichier `.env`, jamais dans le code source.

## Variables d'environnement

Voir `.env.example`.

```env
OPENWEATHER_API_KEY=...
ELECTRICITYMAPS_API_KEY=...
ELECTRICITYMAPS_ZONE=FR
RTE_ECO2MIX_URL=...
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=...
DB_NAME=energy_weather_carbon
```

## Endpoints

- `GET /api/health`
- `POST /api/collect`
- `GET /api/measurements?from=...&to=...`
- `GET /api/weather?from=...&to=...`
- `GET /api/carbon?from=...&to=...`
- `GET /api/dashboard?from=...&to=...`
- `GET /api/correlations?from=...&to=...`

## Echelles geographiques

- OpenWeather fournit des donnees meteo locales pour la ville selectionnee.
- Electricity Maps fournit l'intensite carbone et la production electrique pour la zone nationale `FR`.
- RTE Eco2Mix fournit la demande electrique nationale francaise.

Les graphiques comparent donc une meteo locale avec un contexte electrique national.

## Donnees energie et carbone

La collecte utilise :

- Electricity Maps `carbon-intensity/latest` pour l'intensite carbone ;
- Electricity Maps `power-breakdown/latest` pour les productions par source quand l'acces API le permet ;
- RTE Eco2Mix pour la demande electrique nationale.

Le mix electrique complet et les pourcentages ne sont pas stockes. Le projet conserve seulement les productions en MW utiles au dashboard.

## Demarche Green IT

Le projet limite la precision stockee a ce qui est utile pour l'analyse afin d'eviter de conserver des donnees trop fines et peu exploitables.

Exemples :

- temperature stockee en entier Celsius ;
- humidite et couverture nuageuse stockees en categories ;
- pluie stockee en categories ;
- direction du vent convertie en 8 directions ;
- intensite carbone stockee en entier ;
- mix electrique complet et pourcentages non stockes ;
- collecte declenchee manuellement avec le bouton `Collecter` ;
- plusieurs collectes possibles dans la meme heure, uniquement a la demande de l'utilisateur ;
- pas d'auto-refresh ;
- cles API uniquement cote backend.

## Etat du projet

Application implementee avec backend, frontend, schema SQL, documentation Green IT et ADR.
