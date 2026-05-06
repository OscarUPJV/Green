# ADR 007 - Estimation de l'ensoleillement

## Titre

Estimer l'ensoleillement a partir de la nebulosite

## Contexte

Le sujet demande de manipuler des informations meteo, dont l'ensoleillement.

L'endpoint OpenWeather utilise par le projet fournit la nebulosite, mais ne fournit pas directement une valeur simple d'ensoleillement ou de rayonnement solaire.

Ajouter une autre source de donnees ou un autre endpoint augmenterait le nombre d'appels externes et la complexite du projet.

## Decision

L'ensoleillement est estime a partir de la nebulosite :

- nebulosite faible : ensoleillement estime fort ;
- nebulosite elevee : ensoleillement estime faible.

Cette estimation est stockee et affichee sous forme de categorie.

## Statut

Accepte

## Consequences

- Aucun appel API supplementaire n'est necessaire.
- La donnee reste suffisante pour visualiser une tendance.
- La demarche est coherente avec la sobriete numerique.
- L'ensoleillement reste une estimation, pas une mesure physique directe.
