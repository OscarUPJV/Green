# ADR 004 - Composition plutot qu'heritage

## Titre

Utiliser la composition plutot que l'heritage pour les mesures

## Contexte

Une mesure peut contenir plusieurs familles d'indicateurs : meteo, carbone et production electrique.

Une solution possible aurait ete de creer plusieurs types de mesures par heritage, par exemple `MesureMeteo`, `MesureCarbone` ou `MesureEnergie`. Cette solution aurait ajoute de la complexite et de la duplication pour un besoin simple.

## Decision

Le modele utilise la composition. Une `Mesure` contient des indicateurs specialises au lieu d'avoir plusieurs classes filles.

La logique applicative utilise aussi de la delegation : les routes deleguent aux services, les services deleguent aux repositories et aux transformateurs. Cela evite de concentrer trop de responsabilites dans une seule classe ou fonction.

## Statut

Accepte

## Consequences

- Le modele reste flexible.
- Une meme mesure peut regrouper plusieurs types de donnees.
- Le schema relationnel reste clair.
- Le code evite une hierarchie d'heritage inutile.
- La complexite logicielle est limitee, ce qui est coherent avec une demarche Green IT.
- Certaines mesures peuvent avoir des indicateurs absents selon les donnees disponibles.
