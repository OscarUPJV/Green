# ADR 009 - Distinction entre meteo locale et electricite nationale

## Titre

Afficher clairement les echelles geographiques des donnees

## Contexte

Les donnees manipulees n'ont pas toutes la meme echelle geographique.

OpenWeather fournit des donnees meteo locales pour la ville selectionnee. En revanche, Electricity Maps et RTE Eco2Mix fournissent des donnees nationales pour la zone electrique francaise `FR`.

Sans clarification, l'utilisateur pourrait croire que l'intensite carbone, la production electrique ou la demande sont propres a la ville selectionnee.

## Decision

Le dashboard distingue explicitement les echelles :

- temperature et meteo : donnees locales de la ville selectionnee ;
- intensite carbone, production electrique et demande : donnees nationales pour la zone `FR`.

Le tableau de detail est centre sur la meteo locale et n'affiche pas les donnees carbone nationales comme si elles etaient municipales.

## Statut

Accepte

## Consequences

- L'interpretation des graphiques est plus correcte.
- Le projet evite de presenter une donnee nationale comme une donnee locale.
- Les correlations restent possibles, mais doivent etre expliquees comme des comparaisons entre meteo locale et contexte electrique national.
- La demo demande une explication orale claire sur cette difference d'echelle.
