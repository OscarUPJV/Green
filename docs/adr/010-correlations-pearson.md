# ADR 010 - Calcul de correlations simples

## Titre

Utiliser le coefficient de Pearson pour les correlations

## Contexte

Le projet doit permettre d'observer des relations potentielles entre les donnees meteo, carbone, production electrique et demande.

L'objectif est de fournir une indication simple pour la demonstration, pas de produire une analyse statistique avancee.

## Decision

Les correlations sont calculees avec le coefficient de Pearson.

Le backend construit des couples de valeurs numeriques, ignore les valeurs absentes, puis retourne :

- le coefficient ;
- le nombre de points utilises ;
- une interpretation simple.

## Statut

Accepte

## Consequences

- Le calcul reste simple et peu couteux.
- Le resultat est facile a expliquer pendant la soutenance.
- Les correlations sont suffisantes pour visualiser des tendances.
- Une correlation ne prouve pas une causalite.
- Les resultats dependent du nombre et de la qualite des mesures collectees.
