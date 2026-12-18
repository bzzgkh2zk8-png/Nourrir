# NOURRIR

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

## Contenu (v2)
- `alim.json` + `alim_extra.json` : ~4 700 aliments (le second fichier est généré par `pipeline_extra/build_extra.py` depuis `pipeline_extra/foods.txt`).
- `search.js` : moteur de recherche (accents, multi-mots, synonymes, fautes légères), utilisé partout.
- `arch_src.js`, `arch1.js`, `arch2.js`, `arch_subs.js` : Archéologie expérimentale (recettes, sources, substituts).
- `quiz.js` : quiz de culture culinaire.
- Thèmes : Nuit, Papier, Ardoise, Terre, Sauge (variables CSS dans `index.html`).
- Les références d'archéologie expérimentale sont citées au niveau de l'ouvrage, de mémoire : à recouper avec l'édition citée.

## Contenu récent
- Pages Sport, Enfants, Chiens & chats, Mon placard (photos, avec clé API personnelle), Partage et sauvegarde.
- Cuisson : 65 appareils et ustensiles à choisir dans une liste (sans photo).
- Archéologie expérimentale : 64 reconstitutions sourcées (sources citées de mémoire, au niveau de l'ouvrage).
