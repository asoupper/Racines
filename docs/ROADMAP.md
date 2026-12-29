# Direction et priorités

[Tableau de bord](README.md) · [Critique indépendante](critique-independante.md) · [Contrôles](VALIDATION.md)

La critique décrit une version antérieure. Avant de rouvrir un point, vérifier ce que le joueur voit sur develop.

## Décisions intégrées

| Sujet | Repère GitHub |
| --- | --- |
| Critique initiale | [PR 10](https://github.com/asoupper/Racines/pull/10) |
| Gestes de Bruine et arrivée de l’eau avant la réaction de la plante | [PR 14](https://github.com/asoupper/Racines/pull/14) |
| Consignes adaptatives des trois premières salles, désactivables dans Aide | [PR 15](https://github.com/asoupper/Racines/pull/15) |
| Posture sur un genou, ronces, fin du surlignage des falaises | [PR 16](https://github.com/asoupper/Racines/pull/16) |
| Raccord des pas et démarrage des pouvoirs | [PR 17](https://github.com/asoupper/Racines/pull/17) |

## L’Écoute · principe validé, à intégrer

Après essai du [prototype #21](https://github.com/asoupper/Racines/pull/21), le joueur confirme que l’Écoute rend la résolution plus exigeante et apprécie ce défi. Le ciblage de proximité reste disponible hors Écoute.

- **Réserve de départ** — cinq écoutes par tentative. Recommencer la salle restaure toute la réserve prévue pour cette salle.
- **Révélation** — reprendre le principe visuel et sonore du prototype. Une onde part de Bruine et révèle progressivement les points de départ cachés, les chemins de croissance et les zones d’eau.
- **Retour au paysage** — l’Écoute seule ne laisse aucune trajectoire visible. Les graines restent cachées. Seule la croissance réelle d’une plante laisse une trace persistante.
- **Interprétation à tester** — conserver jusqu’au prochain redémarrage le tracé des portions déjà parcourues par la plante, même après rétraction. La partie qui n’a jamais poussé reste cachée hors Écoute.
- **Progression envisagée** — ajouter des écoutes par paliers pour les salles difficiles. Déterminer les seuils et les quantités après essais.
- **À vérifier** — le joueur n’a pas terminé la salle 65, cinquième du prototype. Le parcours automatisé aboutit, mais un problème de lisibilité ou d’interaction reste possible. Rejouer manuellement avant l’intégration, en conservant les règles et la carte.

## Propositions à arbitrer

1. **Vérifier les dernières intégrations.** Exécuter la compilation et les tests du dépôt, puis filmer une traversée des salles 1 à 5 en navigateur. Noter les écarts au lieu de corriger plusieurs paramètres ensemble.
2. **Tester les premières minutes sans aide orale.** Observer à quel moment le joueur comprend comment monter, rendre l’eau et changer de cible. Noter les hésitations et les commandes inattendues.
3. **Reprendre le point 6 de la critique.** Comparer deux propositions de récompense émotionnelle de fin de chapitre avant de modifier les 18 chapitres.
4. **Préparer la distribution.** Réexaminer les points 7 à 11 sur la version actuelle. Classer les problèmes par impact pour le joueur et facilité de reproduction.

## Relais entre deux fils

Pour une intervention, noter le chantier, la salle, la décision attendue, les fichiers partagés et la PR. Pour la clôture, ajouter le résultat observé, la vérification restante et le lien de fusion. Les PR ouvertes et les tickets GitHub donnent l’état courant des travaux.
