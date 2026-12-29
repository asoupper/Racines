# Racines · L’Écoute

Expérience isolée sur les tableaux 1, 9, 26, 28 et 65. Le rendu SVG est provisoire. La page réutilise les cartes, les règles et le ciblage de proximité du moteur. Elle ne lit ni ne modifie la sauvegarde.

![Écoute dans le tableau 28](apercu.svg)

## Jouer

Depuis la racine avec Node 24, lancer `node prototypes/ecoute/build.mjs` et ouvrir `Racines-Ecoute.html` hors ligne. Le script assemble les modules actuels du moteur. Si leurs imports ou exports changent, revérifier le fichier généré. En développement, la page source se trouve à `/prototypes/ecoute/index.html` sur le serveur Vite.

- E fige le tableau et révèle les zones d’eau, les départs et les trajets possibles. E ou Échap ramène au paysage.
- ← et → déplacent Bruine. T ou un clic sélectionne une cible à portée. ↑ et ↓ font pousser et rétractent la plante.
- Z annule une action sans rendre d’écoute. R réinitialise le tableau. Changer de variante ou de tableau recommence aussi la partie.
- Le son est facultatif. Toutes les informations sont visuelles.

## Comparer

Commencer par le tableau 1 pour découvrir les commandes. Sur le 28, essayer B (cinq écoutes), puis C (cinq avec gravure des trajets), puis A (illimité). Pour plusieurs testeurs, varier cet ordre afin de limiter l’effet de mémorisation.

Après cinq écoutes, vérifier que seule A permet une sixième consultation et que le ciblage local reste disponible partout. En C, une seule écoute révèle tous les trajets en mémoire. Observer si les consultations suivantes servent encore à distinguer les réserves d’eau.

À la sortie, relever le nombre d’écoutes et d’actions. Demander au joueur où il a hésité et s’il a dû recommencer uniquement pour revoir un trajet.
