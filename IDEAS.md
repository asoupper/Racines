# Idées et pistes d'évolution — Racines

Ce document rassemble des concepts additionnels imaginés pour enrichir **Racines**, tout en préservant l'identité du jeu (grille 2D sans saut, gestion de l'eau par zone, portée réduite autour de la créature, règles lisibles et vérifiables par solveur).

---

## 0. Ce qui est fait

| Idée | Où |
| --- | --- |
| Pierres d'eau | Chapitre V |
| Contrainte exacte (vanne à flotteur) | Chapitre VI |
| Greffes | Chapitre VII |
| Plaques sélectives (pédales : Bruine ou un bloc, jamais une plante) | Chapitre IX |
| Commande déportée (conduits) | Chapitre X |
| Plantes jumelles | Chapitre XI |
| Dalles fendues, qui ne portent qu'une fois | Chapitre XII |
| Vanne de trop-plein, ouverte quand le bassin est plein | Chapitre XIII |
| Troisième veine | Chapitre XIV |
| Plantes déjà debout à l'entrée | Chapitre XV |

Pas faits : siphons (contredisent la loi 9 de `LORE.md`), balances, anneaux d'ancrage.

---

## 1. Nouvelles mécaniques de puzzle

### Pierres d'eau (blocs éponges / bassins mobiles)
- Un bloc mobile qui renferme **1 goutte d'eau** (ou augmente de `+1` la réserve de la zone dans laquelle il se trouve).
- En poussant ce bloc d'une veine vers une autre, le joueur transfère physiquement une ressource d'eau d'une zone à l'autre.

### Contrainte exacte (*Fleurs de rosée* / *Thermometers* pur)
- Certaines portes ou fleurs de sortie ne s'ouvrent que si une zone donnée est **entièrement bue** (`0` goutte restante) au moment de franchir le seuil.
- Transforme les réserves maximales en contraintes exactes beaucoup plus déductives.

### Greffes (graines dormantes)
- Une graine inactive placée dans une salle qui ne devient activable que lorsqu'une autre racine vient toucher sa case.
- Tant qu'elle est alimentée par la racine source, le joueur peut faire pousser une nouvelle branche depuis ce nœud relais.

### Siphons entre deux veines
- Une racine traversant la frontière entre deux zones transfère automatiquement `1` goutte de la zone la plus remplie vers la plus vide tant qu'elle reste tendue.
- Crée une tension permanente entre garder la racine comme pont et rééquilibrer les réserves.

### Plaques à poids & balances à deux plateaux
- **Plaques sélectives :** distinguent le poids léger de la créature de la masse d'un bloc de pierre.
- **Balances :** deux plateformes reliées mécaniquement qui montent et descendent en opposition selon l'emplacement d'un bloc.

### Anneaux d'ancrage
- Un segment de racine passant dans un anneau scellé dans la pierre ne peut plus être rétracté par la graine — uniquement par la pointe (ou inversement).
- Impose un ordre précis pour démonter son chemin derrière soi.

---

## 2. Confort de jeu, rejouabilité et partage

### Indices graduels anti-blocage
Remplacer ou compléter la solution complète par un système d'aide en 3 paliers :
1. **Indice d'intention** (ex. : observer depuis quelle case une pointe reste atteignable).
2. **Prochain jalon** (mettre en évidence la prochaine racine ou plaque clé).
3. **Coup de pouce (*Nudge*)** (n'exécuter que les 2 ou 3 prochains coups optimaux).

### Éditeur de salles avec validation par solveur
- Interface sur grille permettant de dessiner ses propres salles (murs, vide, graines, tracés, zones d'eau, blocs, plaques/portes).
- Validation instantanée via le solveur BFS en mode *Portée réduite* pour garantir la faisabilité avant export ou partage par URL.

### Progression par strates (non linéaire)
- Regrouper les salles en chapitres thématiques et débloquer 2 salles d'avance à la fois pour éviter qu'un puzzle difficile ne bloque toute la progression.

### Défi « Élégance / Parcimonie »
- Marqueur discret (par exemple une feuille dorée) affiché lorsqu'une salle est résolue en égalant le nombre minimal de coups calculé par le solveur.

### Replay / Fantôme de solution
- Revoir en accéléré son parcours optimal après avoir complété une salle complexe.

---

## 3. Lisibilité diégétique & atmosphère

### Pierre vivante liée à l'eau
- Faire évoluer l'apparence des roches d'une zone selon l'eau restante (mousse brillante et suintements → pierre mate → micro-fissures sèches) pour renforcer la lecture sans chiffres.

### Architecture narrative en arrière-plan
- Thèmes visuels distincts par strate des ruines (aqueducs envahis, citernes profondes, jardins suspendus) avec fresques gravées évoquant d'anciens mécanismes hydrauliques.

### Feedback physique et sonore organique
- Légère vibration de pierre et particules de poussière lorsqu'un bloc atterrit ou s'empile.
- Timbre musical de plus en plus sec/boisé à mesure qu'une veine approche de `0`, et résonance grave à l'ouverture des portes intérieures.
