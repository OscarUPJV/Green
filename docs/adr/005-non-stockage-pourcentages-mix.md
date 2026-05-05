# ADR 005 - Non-stockage des pourcentages du mix electrique

## Titre

Ne pas stocker les pourcentages du mix electrique

## Contexte

Electricity Maps peut fournir des donnees de production electrique par source et des pourcentages de mix.

Les pourcentages sont des donnees derivees : ils peuvent etre recalcules a partir des productions en MW. Les stocker en plus des productions creerait une redondance et augmenterait le volume de donnees conserve.

## Decision

Le projet stocke les productions en MW entiers, mais ne stocke pas les pourcentages du mix electrique.

Si un affichage en pourcentage est necessaire, le frontend ou le backend peut les recalculer a partir des valeurs stockees.

## Statut

Accepte

## Consequences

- Les donnees redondantes sont evitees.
- Les pourcentages peuvent etre recalcules si necessaire.
- Le volume stocke reste limite.
- Le schema de base de donnees reste plus simple.
- Le frontend doit recalculer les pourcentages s'il doit afficher un mix en parts relatives.
