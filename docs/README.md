# Racines · Tableau de bord

[Jeu sur develop](https://github.com/asoupper/Racines/tree/develop) · [PR ouvertes](https://github.com/asoupper/Racines/pulls) · [Tickets](https://github.com/asoupper/Racines/issues) · [Consignes de travail](../AGENTS.md)

## Démarrer une conversation

Conserver une discussion de direction pour les arbitrages. Ouvrir les autres au premier besoin. Une nouvelle discussion peut repartir de ce dossier sans connaître tout l’historique.

| Discussion | Première question utile | Repère |
| --- | --- | --- |
| 01 · Direction et feuille de route | Quel problème du joueur traiter ensuite et comment juger le résultat ? | [Priorités](ROADMAP.md) |
| 02 · Direction artistique | Quels éléments s’écartent encore du papier découpé ? | [Référence](DIRECTION.md#image) |
| 03 · Bruine et animations | Que donne le passage de la marche à l’invocation dans les deux tailles ? | [Mouvement](DIRECTION.md#bruine) |
| 04 · Gameplay et mécaniques | Quelles conséquences de la rétraction sont difficiles à anticiper ? | [Règles](VALIDATION.md#code) |
| 05 · Conception des niveaux | Où la difficulté change-t-elle trop brusquement ? | [Chapitres](CHAPITRES.md) |
| 06 · Musique et ambiance | Comment rendre audible le retour de la vie sans couvrir les gestes ? | [Son](DIRECTION.md#son) |
| 07 · Narration et univers | Le récit reste-t-il clair quand une salle est rejouée ? | [Récit](DIRECTION.md#récit) |
| 08 · Interface et didacticiel | Un nouveau joueur comprend-il le changement de cible sans aide orale ? | [Parcours](VALIDATION.md#parcours) |
| 09 · Critique et tests | Quels défauts empêcheraient une première distribution ? | [Critique historique](critique-independante.md) |

## Instructions à copier dans le projet ChatGPT

> Réponds en français. Racines est un jeu de réflexion pour navigateur. Consulte le dépôt GitHub asoupper/Racines sur develop, puis AGENTS.md et docs/README.md. Distingue les choix validés, les pistes et les problèmes observés. Pour les changements graphiques, utilise la référence en papier découpé. Préserve la logique des salles. Travaille uniquement dans le cloud pour le code. Ouvre une PR vers develop par intervention et attends mon accord explicite pour fusionner. Si je demande des propositions, attends ma validation avant de les intégrer.

## Passer d’une discussion à une tâche de développement

Copier ce modèle dans un fil Codex Cloud lié au dépôt. Remplacer les crochets et joindre la référence visuelle si elle est nécessaire.

> Racines · [chantier]. Lis AGENTS.md sur develop. Objectif du joueur — [résultat]. Exemple reproductible — [salle, commandes, résultat actuel]. À préserver — [contraintes]. Validation — [résultat observable]. Vérifie les PR en cours. Travaille sur [PR existante ou nouvelle branche]. Rends la PR, les vérifications réalisées et les limites.

À la fin du chantier, conserver le lien de la PR et la décision dans la discussion de direction. Le dépôt contient les choix durables. Les essais abandonnés restent dans leur discussion.
