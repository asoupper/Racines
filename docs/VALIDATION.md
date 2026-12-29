# Développer et vérifier Racines dans le cloud

[Tableau de bord](README.md) · [Consignes](../AGENTS.md)

## Code

| Intervention | Point d’entrée |
| --- | --- |
| Commandes, annulation, pause, volume | [App.tsx](../src/App.tsx) |
| Plateau et composition SVG | [GameCanvas.tsx](../src/components/GameCanvas.tsx) |
| Règles, déplacements, eau et gravité | [rules.ts](../src/engine/rules.ts) |
| Recherche de solution | [solver.ts](../src/engine/solver.ts) |
| Gestes et foulard | [Bruine.tsx](../src/components/Bruine.tsx), [bruineMotion.ts](../src/components/bruineMotion.ts), [bruineScarf.ts](../src/components/bruineScarf.ts) |
| Chronologie et gouttes | [invocation.ts](../src/components/invocation.ts), [WaterFlow.tsx](../src/components/WaterFlow.tsx) |
| Décors | [PaperEveil.tsx](../src/components/PaperEveil.tsx), [ChapterPaper.tsx](../src/components/ChapterPaper.tsx), [PaperWorld.tsx](../src/components/PaperWorld.tsx) |
| Guide et indices | [Discovery.tsx](../src/components/Discovery.tsx), [tutorial.ts](../src/components/tutorial.ts) |
| Sons et ambiances | [audio.ts](../src/engine/audio.ts), [Soundscape.ts](../src/scene/Soundscape.ts) |

## Environnement recommandé

Dans Codex Cloud, associer le dépôt asoupper/Racines. Choisir develop comme base de la tâche et Node 24 pour exécuter directement les tests qui importent des fichiers TypeScript. À la racine, utiliser le fichier de verrouillage du dépôt.

```sh
npm ci
npm run lint
node --test tests/*.mjs
npm run build
```

La commande lint vérifie les types. Pour examiner le jeu dans un navigateur de l’environnement cloud, lancer `npm run dev` et ouvrir le port 3000. Une simulation du moteur ne valide ni le rendu ni le son.

## Parcours

- **Salle 1** — marcher jusqu’à la graine, maintenir la pousse et rejoindre la sortie. Comparer un appui bref au maintien. Vérifier le départ de l’eau et le vent.
- **Salle 2** — quitter la tige, reprendre deux gouttes et ouvrir la porte. Vérifier la lisibilité du losange et le geste de rappel.
- **Salles 3 et 4** — changer de cible avec Tab après avoir cliqué sur la barre, prévisualiser puis rétracter. Vérifier la chute, les ronces et la stabilité des couleurs.
- **Salles 4 et 5** — comparer les deux tailles du personnage. Interrompre une pousse avant l’arrivée de l’eau et rechercher un changement tardif de la plante.
- **Salles 41 et 42** — comparer le cadrage et la position des commandes à fenêtre identique.
- **Selon le changement** — vérifier aussi annulation, réinitialisation, clavier, souris, réduction des animations, retour de pause et réglage du volume.

Pour un bug, consigner le commit, la salle, la taille de fenêtre, le navigateur, la séquence exacte, le résultat observé et le résultat attendu.
