# Demarche Green IT

Le projet adopte une demarche de sobriete numerique en limitant la precision des donnees stockees a ce qui est reellement utile pour l'analyse et la visualisation.

## Choix de reduction

- Temperature stockee en entier Celsius.
- Temperature ressentie stockee en entier Celsius.
- Humidite stockee en pourcentage entier.
- Pluie stockee en millimetres arrondis au dixieme.
- Couverture nuageuse stockee en pourcentage entier.
- Ensoleillement estime a partir de la nebulosite, afin d'eviter un appel API supplementaire.
- Direction du vent convertie en 8 directions.
- Pression conservee en entier hPa, car elle est deja fournie avec une precision raisonnable.
- Intensite carbone stockee en entier gCO2eq/kWh.
- Productions electriques stockees en MW entiers.
- Pourcentages du mix electrique non stockes, car ils peuvent etre recalcules.
- Demande energetique stockee en MW entier quand elle est disponible.

## Declenchement de la collecte

La collecte est declenchee manuellement depuis le bouton `Collecter` du frontend.

Ce choix evite les appels API automatiques inutiles lorsque personne n'utilise l'application. Il limite aussi le volume stocke aux mesures reellement demandees pour la demonstration et l'analyse.

Plusieurs collectes peuvent etre effectuees dans la meme heure si l'utilisateur le demande explicitement. Chaque mesure est horodatee avec l'heure reelle de collecte, afin de conserver plusieurs points distincts sans declencher de collecte automatique.

## Frontend

Le frontend reste leger :

- pas d'appel direct aux APIs externes ;
- pas de cles API exposees ;
- pas d'auto-refresh trop frequent ;
- affichage centre sur les graphiques utiles.
