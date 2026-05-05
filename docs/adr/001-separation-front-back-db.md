# ADR 001 - Separation frontend, backend et base de donnees

## Titre

Separer le frontend, le backend et la base de donnees

## Contexte

Le projet doit collecter des donnees depuis des APIs externes, les stocker, puis les afficher dans un dashboard.

Les APIs utilisees demandent des cles d'acces. Ces cles ne doivent pas etre exposees dans le navigateur. Le frontend doit rester simple et ne doit pas porter la logique de collecte, de transformation Green IT ni de stockage.

Cette separation ajoute un peu de structure au projet, mais elle permet de mieux isoler les responsabilites.

## Decision

Le projet est separe en trois couches principales :

- `frontend` : affichage du dashboard et declenchement manuel de la collecte ;
- `backend` : appels aux APIs externes, transformations Green IT, calculs de correlations et API REST ;
- `database` : stockage relationnel des mesures.

## Statut

Accepte

## Consequences

- Les cles API restent cote backend.
- Le frontend reste plus leger car il ne contient pas les appels OpenWeather, Electricity Maps ou RTE.
- Les transformations de reduction de donnees sont centralisees cote backend.
- La base de donnees est isolee du code d'affichage.
- Les responsabilites sont plus faciles a comprendre, maintenir et tester.
- La structure du projet est plus longue a mettre en place qu'une application monolithique simple.
