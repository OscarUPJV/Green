# Dashboard meteo-energie-carbone

Application web de suivi meteo, energie et carbone dans une demarche Green IT.

Le projet collecte des donnees meteo pour des villes francaises via OpenWeather et des donnees carbone/energie pour la zone electrique francaise via Electricity Maps. Les donnees sont reduites a une precision utile, stockees dans MySQL, puis affichees sous forme de series temporelles et de correlations.

## Objectifs

- Collecter des donnees meteo depuis OpenWeather.
- Collecter l'intensite carbone, la demande et le mix electrique depuis Electricity Maps.
- Stocker les mesures dans une base MySQL.
- Afficher un dashboard web leger.
- Visualiser les donnees sous forme de graphiques temporels.
- Calculer des correlations simples, notamment temperature / intensite carbone.
- Documenter les choix techniques avec des ADR.

## Structure

```text
energy-weather-carbon-dashboard/
├── backend/
│   └── src/
│       ├── controllers/
│       ├── repositories/
│       ├── routes/
│       ├── services/
│       └── utils/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
├── database/
│   └── schema.sql
├── docs/
│   ├── architecture.md
│   ├── base-donnees.md
│   ├── green-it.md
│   ├── modele-domaine.md
│   └── adr/
└── README.md
```

## APIs utilisees

- OpenWeather : donnees meteo par ville.
- Electricity Maps : intensite carbone et donnees energie pour la zone `FR`.

Les cles API doivent rester dans un fichier `.env`, jamais dans le code source.

## Variables d'environnement

Voir `.env.example`.

```env
OPENWEATHER_API_KEY=...
ELECTRICITYMAPS_API_KEY=...
ELECTRICITYMAPS_ZONE=FR
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=...
DB_NAME=energy_weather_carbon
```

## Endpoints prevus

- `GET /api/health`
- `POST /api/collect`
- `GET /api/measurements?from=...&to=...`
- `GET /api/weather?from=...&to=...`
- `GET /api/carbon?from=...&to=...`
- `GET /api/dashboard?from=...&to=...`
- `GET /api/correlations?from=...&to=...`

## Donnees Electricity Maps

La collecte utilise :

- `carbon-intensity/latest` pour l'intensite carbone ;
- `power-breakdown/latest` pour la demande et les productions par source quand l'acces API le permet.

Les pourcentages du mix electrique ne sont pas stockes, car ils peuvent etre recalcules a partir des productions en MW.

## Demarche Green IT

Le projet limite la precision stockee a ce qui est utile pour l'analyse afin d'eviter de conserver des donnees trop fines et peu exploitables.

Exemples :

- temperature stockee en entier Celsius ;
- humidite et couverture nuageuse stockees en pourcentages entiers ;
- pluie stockee en millimetres arrondis au dixieme ;
- direction du vent convertie en 8 directions ;
- intensite carbone stockee en entier ;
- pourcentages du mix electrique non stockes car recalculables ;
- collecte declenchee manuellement avec le bouton `Collecter` ;
- plusieurs collectes possibles dans la meme heure, uniquement a la demande de l'utilisateur ;
- frontend leger ;
- cles API uniquement cote backend.

## Etat du projet

Architecture initiale creee. Les choix techniques et le code restent a implementer.
