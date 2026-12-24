# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projet

**Racines** : jeu de puzzle-plateforme 2D sur grille (React + TypeScript + Vite, rendu SVG). Une créature sans saut traverse des ruines en faisant pousser/rétracter des racines dont chaque segment boit l'eau de la zone de sa case. Le projet est né comme applet Google AI Studio (d'où `.env.example` avec `GEMINI_API_KEY`, `DISABLE_HMR` dans `vite.config.ts`, et les dépendances `@google/genai`, `express`, `dotenv`, inutilisées dans `src/`).

Documents de conception (en français) :
- `racines-proposition-initiale-de-conception.md` : source des règles fondamentales, des décisions tranchées et des risques à tester (section 8). À lire avant de toucher aux règles.
- `IDEAS.md` : mécaniques hors cœur. Plusieurs y sont déjà implémentées (tableau en tête du fichier).
- `EVALUATION.md` : grille de playtest des 100 salles (titres et chapitres de référence).
- `LORE.md` : bible du monde (la lutine Bruine, le village du Pont, le jardin d'avant qui retient toute l'eau). La « créature » du code et des autres documents, c'est elle. Chaque règle y a un habillage diégétique (« lois ») et les nouvelles mécaniques y sont classées selon les invariants. À l'écran, une phrase par salle et un épilogue (`src/story.ts`) : ils racontent et ne donnent jamais d'indice de résolution. Toute nouvelle mécanique doit être cohérente avec ses lois, ou les modifier explicitement.

Le code a dépassé le périmètre du prototype décrit dans la proposition (7 salles) : 100 salles en 18 chapitres, dont des mécaniques que la proposition excluait explicitement du prototype (contrainte « zone exacte »). En cas d'écart entre doc et code, le signaler plutôt que d'aligner silencieusement l'un sur l'autre.

## Commandes

```bash
npm install
npm run dev                      # http://localhost:3000
npm run lint                     # tsc --noEmit (seul contrôle statique ; pas d'ESLint)
npm run build                    # bundle dans dist/
npm run build:single             # idem + dist/racines.html, page autonome à partager par lien
```

Pas de lockfile versionné, pas de framework de test. Le moteur est du TS pur sans dépendance au DOM, donc on peut le vérifier en tête-à-tête avec `tsx` (déjà en devDeps), par exemple un script hors du dépôt :

```ts
import { LEVELS } from './src/engine/levels.ts';
import { createInitialState } from './src/engine/rules.ts';
import { solveFromState } from './src/engine/solver.ts';
for (const l of LEVELS) for (const mode of ['halo', 'global'] as const) {
  const r = solveFromState(l, createInitialState(l), mode);
  console.log(l.index, l.title, mode, r.solvable, r.minSteps, r.hitLimit ? 'LIMIT' : '');
}
```

Toute modification de règle ou de salle doit être revalidée ainsi sur les 100 salles, dans les deux modes (moins d'une minute au total). Pour une grande salle, vérifier aussi que `isSoftLocked` (plafond 4 500 états) reconnaît encore les impasses.

## Architecture

`src/engine/` (logique pure) et `src/` + `src/components/` (React).

- **`types.ts`** : `LevelDef` (statique) vs `GameState` (dynamique, minimal : position, longueurs de racines, positions des blocs, verrous déclenchés, dalles brisées). Coordonnées : `(0,0)` en bas à gauche, y vers le haut ; `cells[y][x]`.
- **`rules.ts`** : toutes les règles. Fonctions sans mutation de l'état d'entrée : `growRoot` / `retractRoot` / `moveCreature` clonent (`cloneState`) et renvoient `{ state, outcome }` avec un `outcome` typé (`dry`, `blocked`, `out_of_range`…) que l'UI utilise pour le feedback. L'eau n'est **jamais stockée** : `getWaterStatus` la recalcule à partir des segments actifs (et des pierres d'eau). Les états de socles/portes sont aussi dérivés, sauf les verrous (`latchedPlates`). La gravité (créature, blocs) est appliquée après chaque action par `settle` ; `finishAction` brise ensuite la dalle fendue que la créature vient de quitter, puis réapplique la gravité. `getRetractionPreview` calcule les conséquences d'une rétraction (y compris le flétrissement en cascade des greffes) pour l'aperçu `Shift`.
- **`solver.ts`** : BFS exhaustif sur l'état sérialisé (`serializeState`), plafonné à 35 000 états (`hitLimit`). `isSoftLocked` alimente l'alerte « annuler » de l'UI. **Si on ajoute un champ à `GameState` qui influence le jeu, il faut l'ajouter à `serializeState`**, sinon le solveur fusionne des états distincts et donne des résultats faux.
- **`levels.ts`** : `buildLevel` parse une carte ASCII (lignes écrites de haut en bas, inversées en y). Légende : `#` pierre, `~` vide mortel, `>` sortie, `@` départ ; les caractères de graines (sauf greffes) deviennent de la pierre ; socles, portes et blocs sont repérés par le caractère déclaré dans leur config. Les tracés des racines sont des listes explicites de coordonnées, pas déduits de la carte ; une zone est un prédicat `contains(x, y)`. `CHAPTERS` regroupe les salles.
- **`roomBuilder.ts`** et **`lateRooms.ts`** : salles 35 à 100, dans une écriture plus compacte (légende en tête de `roomBuilder.ts`). Les salles 35 à 99 viennent d'une recherche automatique guidée par le solveur, puis triée à la main ; toute retouche, même d'une case, peut ouvrir un raccourci et doit repasser au solveur.
- **`story.ts`** (dans `src/`) : la phrase de chaque salle, par rang, et l'épilogue.
- **`audio.ts`** : synthèse Web Audio (`soundEngine` singleton), aucun fichier son.
- **`App.tsx`** : détient l'état de jeu, la pile d'annulation (snapshots de `GameState`), le clavier, la répétition au maintien (200 ms par segment), le mode `halo`/`global`, les statistiques et le journal d'actions par salle.
- **`components/GameCanvas.tsx`** : rendu SVG de la grille et clics sur les racines ; il déduit de deux états successifs les attitudes de Bruine et les segments qui se referment (purement visuel). **`Bruine.tsx`** et **`PlantSegment.tsx`** : dessin de la lutine et des plantes. **`components/PlaytestDrawer.tsx`** : panneau « Test & Solveur » qui lance le solveur depuis l'état initial ou courant.

## Mécaniques des chapitres IX à XV

- Socle `weight` (pédale) : actif sous la créature ou un bloc, jamais sous une racine. Socle `full` : actif quand la zone a toutes ses gouttes (inverse de `dry`).
- `conduitPos` : la racine se commande depuis sa bouche ou sa pointe, plus depuis sa graine.
- `twinId` : deux racines avancent et reculent ensemble, ou l'action est refusée. Seule la première déclarée est ciblable.
- `slabs` : dalles qui se brisent quand la créature les quitte (pas quand un bloc les quitte).
- `startLength` : racine déjà poussée à l'entrée. `chapitre-15` est cité en dur dans `GameCanvas.tsx` (pas de pousse violette).

## Invariants de conception à préserver

Issus de la proposition ; les changer est une décision de design, pas un détail d'implémentation :
- Pas de saut ni de marche d'une case ; on monte uniquement porté par une racine. Chute sans dommage ; le vide ramène au dernier appui.
- Halo de commande = 2 cases en distance de Chebyshev ; le mode `global` n'existe que comme outil de test (risque 1 : vérifier que la position compte vraiment).
- Un segment boit dans la zone de **sa case**, pas de sa graine. L'eau n'est jamais perdue (toujours récupérable par rétraction) ; la permanence vit dans le monde (blocs, verrous).
- Tracés fixes sans embranchement. Au plus 5 gouttes par zone, 3 zones par salle ; trois palettes (`emerald`, `amber`, `azure`).
- Aucun chiffre à l'écran côté joueur : l'eau se lit par la couleur et les gouttes.

## Branches

D'après le README : `main` stable, `develop` intégration, `feature/<nom>` depuis `develop`.
