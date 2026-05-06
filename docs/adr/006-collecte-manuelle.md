# ADR 006 - Collecte manuelle des donnees

## Titre

Declencher la collecte uniquement depuis le bouton `Collecter`

## Contexte

Le projet doit recuperer des donnees meteo, carbone, energie et demande depuis plusieurs sources externes.

Une collecte automatique periodique aurait pu etre mise en place, par exemple toutes les heures. Cependant, pour une application de demonstration, cela peut produire des appels API et des donnees stockees meme lorsque personne n'utilise le dashboard.

## Decision

La collecte est declenchee uniquement par l'utilisateur avec le bouton `Collecter`.

Il n'y a pas d'auto-refresh et pas de collecte automatique au demarrage du backend.

## Statut

Accepte

## Consequences

- Les appels API inutiles sont evites.
- Le volume stocke reste lie aux besoins reels de demonstration.
- L'utilisateur garde le controle sur le moment de la collecte.
- Plusieurs collectes peuvent etre faites dans la meme heure si l'utilisateur le demande.
- Le projet ne produit pas d'historique automatiquement en arriere-plan.
