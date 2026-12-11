# Mise en place

Appli de cuisine en français (recettes, ingrédients, budget, plan de semaine). Web statique, sans build, installable (PWA) et utilisable hors ligne.

## Utiliser
Ouvrir le lien, puis :
- iPhone (Safari) : Partager → Sur l'écran d'accueil
- Android (Chrome) : menu ⋮ → Installer l'application

## Développer
```
python3 -m http.server 8765
```
Après modification, incrémenter `V` dans `sw.js` pour que les téléphones rechargent le cache.

## Crédits
Textes de l'encyclopédie issus de Wikipédia, sous licence CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.fr).
