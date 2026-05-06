# ADR 005 - Non-stockage du mix electrique complet

## Titre

Ne stocker que les productions utiles au dashboard

## Contexte

Electricity Maps peut fournir des donnees de production electrique par source. Certaines sources, comme la biomasse, le petrole, les imports, les exports ou les valeurs inconnues, peuvent etre disponibles selon la reponse de l'API.

Le dashboard n'affiche pas un mix electrique complet en pourcentages. Il affiche uniquement quelques productions utiles a la demonstration : solaire, eolien, hydraulique, nucleaire, gaz et charbon.

## Decision

Le projet stocke seulement les productions en MW utilisees par le dashboard.

Le projet ne stocke pas les pourcentages du mix electrique et ne pretend pas pouvoir recalculer le mix officiel complet, car toutes les sources disponibles dans l'API ne sont pas conservees.

Des parts relatives peuvent etre calculees uniquement sur les sources stockees, si un affichage simplifie est necessaire.

## Statut

Accepte

## Consequences

- Le projet conserve uniquement les donnees utiles a l'interface actuelle.
- Le volume stocke reste limite.
- Le schema de base de donnees reste plus simple.
- Le dashboard ne permet pas de reconstruire le mix electrique officiel complet.
- Si l'application doit afficher un mix complet plus tard, il faudra ajouter explicitement les sources manquantes.
