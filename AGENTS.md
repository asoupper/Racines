# Travailler sur Racines

Racines est un jeu de réflexion pour navigateur. Bruine emprunte l’eau de la pierre, façonne des passages et récupère l’eau en rétractant les racines. Les 100 salles forment 18 chapitres.

## Avant une intervention

- Lire [le tableau de bord](docs/README.md) et la fiche liée au chantier. Vérifier la version actuelle des fichiers concernés et les PR ouvertes. Une discussion peut être plus ancienne que le code.
- Travailler dans le cloud sur [asoupper/Racines](https://github.com/asoupper/Racines). Ne pas utiliser le Mac du propriétaire pour développer, compiler ou tester.
- Partir du dernier `develop` pour chaque nouvelle intervention. Si la demande concerne une PR en cours, retrouver sa branche et la mettre à jour. Garder une branche par changement cohérent.
- Pour une demande de propositions, présenter les options avant de coder. Pour une correction, reproduire le défaut et signaler les limites de la vérification.

## Garde-fous

- Préserver la jouabilité, les cartes, les ressources et la logique des énigmes sauf demande explicite. Séparer les changements visuels et les changements de règles.
- Conserver les commandes clavier et souris, la lisibilité à petite échelle et la réduction des animations. Se reporter aux [décisions artistiques](docs/DIRECTION.md).
- Coordonner les changements concurrents dans `src/App.tsx` et `src/components/GameCanvas.tsx`. Relire les changements intervenus sur `develop` avant de résoudre un conflit.

## Livraison

- Dans un environnement cloud équipé de Node 24, suivre [les contrôles](docs/VALIDATION.md) adaptés au changement. Distinguer les tests réellement exécutés, les simulations et les vérifications manquantes.
- Ouvrir une PR vers `develop`, avec objectif, salles touchées, contrôles et risques résiduels. Joindre un aperçu quand le changement est visuel et qu’un rendu est disponible.
- Ne fusionner que sur demande explicite du propriétaire. Vérifier alors la cible, le dernier commit et le résultat de la fusion. Ne pas déployer sans demande.
- Mettre à jour le document concerné lorsqu’une décision durable change. Répondre en français et donner le lien de la PR.
