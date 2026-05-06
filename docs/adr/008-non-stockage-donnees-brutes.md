# ADR 008 - Non-stockage des reponses API brutes

## Titre

Ne pas stocker les reponses brutes des APIs externes

## Contexte

OpenWeather, Electricity Maps et RTE Eco2Mix renvoient plus de donnees que celles utilisees dans le dashboard.

Stocker les reponses JSON completes permettrait de conserver toutes les informations disponibles, mais augmenterait fortement le volume stocke et melangerait des donnees utiles avec des donnees non exploitees.

## Decision

Le projet ne stocke pas les reponses API brutes.

Le backend extrait uniquement les indicateurs utiles pour l'application, les transforme, puis stocke ces valeurs reduites dans MySQL.

## Statut

Accepte

## Consequences

- Le volume de stockage est reduit.
- La base contient uniquement des donnees utiles a la visualisation et aux correlations.
- Le schema reste plus lisible.
- Certaines informations disponibles dans les APIs ne peuvent pas etre retrouvees apres coup.
- Si une nouvelle donnee devient utile, il faudra l'ajouter explicitement au modele et au schema.
