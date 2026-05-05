# Modele de domaine

## Classes principales

- `Lieu`
- `Mesure`
- `IndicateursMeteo`
- `IndicateursCarbone`
- `IndicateursProduction`
- `Correlation`

## Relations

- Un `Lieu` possede plusieurs `Mesure`.
- Une `Mesure` appartient a un `Lieu`.
- Une `Mesure` contient des `IndicateursMeteo`.
- Une `Mesure` contient des `IndicateursCarbone`.
- Une `Mesure` peut contenir des indicateurs de production electrique.
- Une `Correlation` compare deux indicateurs issus des mesures stockees.

## Diagramme de classes

```mermaid
classDiagram
  class Lieu {
    nom
    pays
    latitude
    longitude
    codeZoneElectrique
  }

  class Mesure {
    dateTime
  }

  class IndicateursMeteo {
    temperature
    temperatureRessentie
    humidite
    pression
    vitesseVent
    directionVent
    pluie
    nebulosite
    ensoleillementEstime
  }

  class IndicateursCarbone {
    intensiteCarbone
    demandeEnergetique
  }

  class IndicateursProduction {
    productionSolaire
    productionEolienne
    productionHydraulique
    productionNucleaire
    productionGaz
    productionCharbon
  }

  class Correlation {
    indicateurSource
    indicateurCompare
    coefficient
    nombrePoints
  }

  Lieu "1" --> "*" Mesure
  Mesure "1" --> "1" IndicateursMeteo
  Mesure "1" --> "1" IndicateursCarbone
  Mesure "1" --> "0..1" IndicateursProduction
  Correlation "*" --> "*" Mesure
```

## Donnees manipulees

### `Lieu`

- Nom de la ville.
- Pays.
- Latitude et longitude.
- Code de zone electrique.

### `Mesure`

- Horodatage de la collecte.
- Lieu associe.

### `IndicateursMeteo`

- Temperature.
- Temperature ressentie.
- Humidite.
- Pression.
- Vitesse du vent.
- Direction du vent.
- Pluie.
- Nebulosite.
- Ensoleillement estime.

L'ensoleillement n'est pas collecte par une API dediee. Il est estime a partir de la nebulosite fournie par OpenWeather : moins il y a de nuages, plus l'ensoleillement estime est eleve. Ce choix evite un appel API supplementaire.

### `IndicateursCarbone`

- Intensite carbone.
- Demande energetique.

### `IndicateursProduction`

- Production solaire.
- Production eolienne.
- Production hydraulique.
- Production nucleaire.
- Production gaz.
- Production charbon.

### `Correlation`

- Indicateur source.
- Indicateur compare.
- Coefficient de correlation.
- Nombre de points utilises.

## Composition plutot qu'heritage

Le modele utilise la composition plutot que l'heritage.

Au lieu de creer plusieurs types de mesures qui heritent d'une classe commune, une `Mesure` compose les indicateurs dont elle a besoin. Ce choix est adapte car une meme mesure peut contenir a la fois des donnees meteo, carbone et energie.
