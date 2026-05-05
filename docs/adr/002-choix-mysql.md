# ADR 002 - Choix de MySQL

## Titre

Utiliser MySQL pour stocker les mesures

## Contexte

Le projet stocke des mesures horodatees liees a des lieux, avec des indicateurs meteo, carbone et energie.

Ces donnees sont structurees : un lieu possede plusieurs mesures, et une mesure regroupe plusieurs familles d'indicateurs. Il faut pouvoir filtrer par ville et par periode pour afficher les graphiques.

Le choix de la base doit aussi rester compatible avec la demarche Green IT : limiter le volume stocke, eviter les donnees redondantes et utiliser des types adaptes.

## Decision

MySQL est choisi comme base de donnees relationnelle.

Le schema utilise des tables separees pour les lieux, les mesures, les indicateurs meteo et les indicateurs carbone. Les types numeriques sont choisis au plus juste quand c'est possible (`TINYINT`, `SMALLINT`, `INT`).

## Statut

Accepte

## Consequences

- Les relations entre lieux, mesures et indicateurs sont faciles a modeliser.
- Les types numeriques permettent de limiter l'espace de stockage.
- Les index facilitent les recherches par date et par lieu.
- Les contraintes SQL evitent certaines valeurs incoherentes.
- MySQL necessite une installation et une configuration locale.
