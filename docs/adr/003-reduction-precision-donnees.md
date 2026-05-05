# ADR 003 - Reduction de precision des donnees stockees

## Titre

Reduire la precision des donnees avant stockage

## Contexte

Les APIs peuvent fournir des donnees plus precises que necessaire pour les besoins du dashboard.

Le projet cherche a visualiser des tendances et des correlations, pas a faire une analyse scientifique haute precision. Stocker trop de decimales ou des donnees tres fines augmenterait le volume conserve sans apporter de valeur importante pour la demonstration.

## Decision

Les donnees sont reduites avant stockage :

- temperatures arrondies en degres Celsius ;
- humidite, nebulosite et pluie converties en categories ;
- direction du vent convertie en 8 directions ;
- intensite carbone stockee en entier ;
- productions electriques stockees en MW entiers.

## Statut

Accepte

## Consequences

- Moins de volume stocke.
- Donnees plus simples a comparer et visualiser.
- Demarche coherente avec les objectifs Green IT.
- Schema SQL plus compact grace a des types adaptes.
- Une partie de la precision originale est perdue.
- Le projet reste adapte a son objectif : visualiser des tendances et non conserver les donnees brutes.
