# Base de donnees

## Choix

La base choisie est MySQL, car les donnees sont structurees et relationnelles.

Les mesures sont liees a un lieu et a un horodatage. MySQL permet de representer ces relations avec des tables, des cles etrangeres et des index. Les types numeriques comme `TINYINT`, `SMALLINT` et `INT` permettent aussi de limiter l'espace de stockage.

## Tables

- `lieu` : villes et zone electrique associee.
- `mesure` : horodatage d'une collecte pour un lieu.
- `indicateurs_meteo` : donnees meteo transformees.
- `indicateurs_carbone` : intensite carbone, demande energetique et productions electriques.
- `collection_logs` : historique des collectes.

La colonne `mesure.date_time` correspond au moment ou l'utilisateur clique sur `Collecter`. Elle ne reprend pas directement l'horodatage des APIs externes, car celui-ci peut rester identique pendant une heure et empecherait de conserver plusieurs collectes manuelles dans la meme heure.

La table `lieu` represente la ville utilisee pour la meteo locale. Les indicateurs carbone, energie et production stockes avec la mesure correspondent a la zone electrique nationale `FR`.

## Ensoleillement estime

L'ensoleillement n'est pas stocke dans une colonne dediee. Il est deduit de `indicateurs_meteo.nebulosite_categorie`.

Ce choix evite de dupliquer une information deja disponible : une nebulosite faible correspond a un ensoleillement estime fort, tandis qu'une nebulosite elevee correspond a un ensoleillement estime faible.

## Script

Le script SQL principal est disponible dans `database/schema.sql`.
