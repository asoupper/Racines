# Racines — Critique indépendante

**Version analysée** — Branche [develop — 4a26be8](https://github.com/asoupper/Racines/commit/4a26be8c12c8059cffef605f0ab9c3229c60e80c), après fusion de la PR nº 8.

J'ai lancé le jeu dans le cloud, joué aux premiers tableaux, examiné plusieurs niveaux avancés, testé l'affichage sur deux formats d'écran et analysé les 100 niveaux avec le solveur.

Je vais volontairement oublier que nous avons participé ensemble à sa conception et me placer dans la position d'un joueur qui découvre le jeu.

---

## 1. Mon verdict

> **Racines est un jeu de réflexion qui possède une véritable identité et une excellente idée centrale. Il donne cependant encore l'impression d'un prototype très abouti auquel il manque une dernière couche de mise en scène, d'ergonomie et de direction artistique globale.**

Si je découvrais Racines aujourd'hui sur itch.io, je serais suffisamment intrigué pour y jouer.

Si je le découvrais sur l'App Store à CHF 4.90, je trouverais que la finition ne justifie pas encore son prix.

| Critère | Note actuelle |
|---|---:|
| Originalité du concept | 8,5/10 |
| Mécaniques de jeu | 8/10 |
| Direction artistique | 7/10 |
| Construction des énigmes | 7,5/10 |
| Univers et narration | 7/10 |
| Animations et sensations | 6,5/10 |
| Apprentissage | 5/10 |
| Interface utilisateur | 4/10 |
| Ergonomie mobile | 4/10 |
| Sentiment de progression | 5/10 |
| Finition générale | 5/10 |
| **Appréciation globale** | **6,5/10** |
| **Potentiel** | **8,5/10** |

Ces notes constituent mon appréciation éditoriale. Je réserve mon jugement sur la musique et le mixage sonore, que je n'ai pas pu écouter directement pendant cette session.

---

## 2. Ce qui fonctionne vraiment bien

### La mécanique centrale est excellente

C'est probablement la plus grande force de Racines.

Faire pousser une plante pour créer un passage est une idée intéressante. Devoir ensuite la rétracter pour récupérer l'eau nécessaire à la suite devient beaucoup plus intéressant.

Dans le deuxième niveau, **La Corniche**, on comprend progressivement qu'il faut accepter de défaire ce que l'on vient de construire pour pouvoir continuer.

Cette mécanique possède plusieurs qualités.

- Elle est relativement simple à comprendre.
- Elle permet des énigmes complexes.
- Elle est cohérente avec l'univers.
- Elle donne une valeur concrète à chaque goutte d'eau.
- Elle permet une progression sans introduire constamment de nouveaux pouvoirs.

Surtout, elle possède une dimension presque philosophique. Il faut parfois abandonner quelque chose pour permettre à autre chose de naître.

**C'est là que se trouve l'âme du jeu.**

Je préserverais absolument cette mécanique.

### L'univers possède un potentiel émotionnel

Une petite lutine traverse un monde desséché avec quelques gouttes d'eau pour faire renaître la vie.

C'est une prémisse immédiatement compréhensible, universelle et suffisamment évocatrice pour fonctionner sans longs dialogues.

Certaines phrases narratives sont particulièrement réussies.

> « Derrière elle, le pont du village n'enjambe que du sable. Elle continue. »

Il y a dans cette écriture une sobriété que je conserverais.

La progression du désert vers un environnement végétal est également une excellente promesse visuelle.

### Le contenu est déjà conséquent

Le jeu comporte actuellement **100 niveaux répartis en 18 chapitres**.

J'ai vérifié automatiquement leur résolution. Le solveur trouve une solution pour chacun des 100 niveaux dans le mode actuel.

C'est une base technique solide.

Je ne développerais aucun niveau supplémentaire pour le moment.

---

## 3. Le principal problème du jeu, son interface

🔴 **Priorité absolue**

C'est le premier élément qui m'a sorti de l'univers.

Lorsque j'ouvre Racines, je vois immédiatement :

- Le titre.
- Le réglage du volume.
- Le bouton du solveur.
- Les 18 chapitres en chiffres romains.
- Une barre de défilement horizontale.
- Le titre du chapitre.
- Une instruction.
- Les numéros des niveaux.
- Le titre du niveau.
- La portée du pouvoir.
- Une phrase narrative.
- Le plateau.
- Les boutons de commande.
- Les raccourcis clavier.

C'est énormément d'informations avant même d'avoir commencé à jouer.

L'interface ressemble encore à un outil permettant de tester et de développer le jeu.

### Sur téléphone, le problème devient critique

J'ai testé le niveau 1 dans une fenêtre de 390 × 844 pixels, représentative d'un smartphone.

Le plateau occupe environ **34 % de la hauteur de l'écran**.

En orientation paysage, dans une fenêtre de 844 × 390 pixels, seule une partie du plateau est visible sans faire défiler la page.

Pour un jeu destiné au mobile, c'est rédhibitoire.

D'autant que les tableaux avancés deviennent très denses. Certains comportent 20 colonnes. Sur un téléphone, chaque case peut alors mesurer moins de 20 pixels.

Les interrupteurs, les graines, les symboles et Bruine deviennent minuscules.

#### Ce que je ferais

Je viserais une interface beaucoup plus dépouillée.

| Élément | Décision |
|---|---|
| Titre Racines | Écran d'accueil uniquement |
| Sélection des chapitres | Carte du monde |
| Sélection des niveaux | Carte du monde |
| Volume | Menu pause |
| Solveur | Version développeur uniquement |
| Instructions clavier | Masquées sur mobile |
| Texte narratif | Apparition temporaire |
| Nom du niveau | Apparition temporaire |
| Gouttes d'eau | Toujours visibles |
| Commandes | Intégrées à l'écran de jeu |
| Plateau | Occupe l'espace disponible |

Le joueur devrait avoir l'impression de regarder une illustration animée dans laquelle il peut intervenir.

Aujourd'hui, il regarde une illustration animée insérée dans une interface.

---

## 4. Les premières minutes sont insuffisamment travaillées

🔴 **Priorité absolue**

Les cinq premières minutes déterminent si le joueur va continuer.

Le premier niveau porte le titre *L'Éveil*. L'intention est bonne, mais le jeu affiche immédiatement des notions comme « Racines porteuses et socles maintenus » et « Portée : halo 2 cases ».

Ce vocabulaire est technique. Un nouveau joueur ignore encore ce qu'est un socle, une racine porteuse ou un halo.

### Le problème du bouton « Pousser »

Le terme est ambigu.

Est-ce que Bruine pousse un objet ? Est-ce qu'elle fait pousser une plante ? Est-ce qu'il faut maintenir le bouton ?

« Rétracter » est également assez abstrait.

Et la différence entre « Rétracter » et « Annuler » est fondamentale pour comprendre le jeu.

Je remplacerais progressivement ces explications par un apprentissage visuel.

#### Comment j'imagine les cinq premiers niveaux

| Niveau | Découverte principale |
|---|---|
| 1 | Une graine peut pousser grâce à l'eau |
| 2 | L'eau peut être récupérée |
| 3 | Une plante peut maintenir un mécanisme |
| 4 | Certaines zones sont dangereuses |
| 5 | Un mécanisme peut rester activé définitivement |

Une seule découverte importante à la fois.

Dans le deuxième niveau, par exemple, lorsqu'on se retrouve à court d'eau, une goutte pourrait apparaître à l'intérieur de la racine déjà développée et remonter légèrement.

Après quelques secondes, Bruine pourrait penser :

*« L'eau est encore là… »*

Le joueur aurait alors la satisfaction de découvrir la solution lui-même.

C'est beaucoup plus gratifiant qu'une instruction fonctionnelle.

---

## 5. La direction artistique manque encore de cohérence

🟠 **Priorité élevée**

Les décors sont agréables. Les palettes désertiques fonctionnent particulièrement bien, et le passage progressif vers les verts constitue une bonne direction.

Mais je distingue encore trois langages graphiques différents.

| Élément | Impression |
|---|---|
| Arrière-plans | Illustration contemplative |
| Terrain et personnages | Jeu de plateforme stylisé |
| Mécanismes | Schéma technique |

Cette différence devient particulièrement visible dans les niveaux avancés.

### Les mécanismes ressemblent à des circuits électriques

C'est mon principal reproche graphique après l'interface.

Dans les derniers chapitres, les lignes orange reliant les interrupteurs aux portes, les petits cercles, les losanges et les raccordements donnent parfois l'impression de regarder un circuit imprimé.

Or nous sommes dans un univers de racines, de sève et d'eau.

Je transformerais ces connexions en éléments naturels.

- Des racines fossilisées qui traversent la roche.
- Des nervures incrustées dans la pierre.
- Des ramifications qui se remplissent de sève.
- Une impulsion lumineuse qui voyage jusqu'à la porte lors de l'activation.
- Des mécanismes de pierre qui s'ouvrent comme une fleur.

Les connexions doivent rester parfaitement lisibles. Leur apparence peut néanmoins participer à l'univers.

### Le terrain reste trop géométrique

Les blocs rocheux sont beaucoup plus convaincants qu'auparavant. Malgré tout, on distingue encore régulièrement la grille sous-jacente.

Les angles droits, les raccordements répétitifs et certaines plateformes rectangulaires rappellent la construction par cases.

Je conserverais intégralement la grille logique et travaillerais davantage sur sa représentation.

- Falaises continues.
- Bords irréguliers.
- Surplombs naturels.
- Racines pendantes.
- Strates rocheuses traversant plusieurs cases.
- Végétation qui masque certaines jonctions.

Il faut conserver une lecture précise des surfaces sur lesquelles Bruine peut marcher.

### Bruine mérite davantage d'attention

J'ai également constaté une incohérence importante dans `develop`.

Le texte présente Bruine pieds nus et évoque sa calebasse. Le personnage affiché utilise encore son ancienne représentation.

La dernière proposition avec les pieds nus, la tresse et la demi-calebasse n'est pas intégrée à cette branche.

Je considère cette évolution comme importante. La calebasse peut devenir l'élément graphique emblématique du jeu, particulièrement si elle est utilisée pour matérialiser la réserve d'eau et l'évolution de Bruine.

---

## 6. Il manque une véritable récompense émotionnelle

🔴 **Priorité absolue**

C'est probablement le point sur lequel j'insisterais le plus en tant que directeur artistique.

Le jeu raconte le retour de la vie.

Pourtant, lorsque je termine un niveau, je découvre principalement un panneau « Salle franchie », un temps et un nombre de retours.

Cela ressemble à un bilan de performance.

Le joueur vient de consacrer plusieurs minutes à comprendre une énigme, à gérer ses ressources et à faire pousser des plantes. La récompense devrait être sensorielle et émotionnelle.

### J'imagine plutôt cette séquence

1. Bruine franchit la porte.
2. Le temps ralentit légèrement.
3. Une dernière goutte tombe dans le sol.
4. Des racines se propagent sous ses pieds.
5. Quelques brins d'herbe apparaissent.
6. Une fleur s'ouvre.
7. Une courte ponctuation musicale accompagne la scène.
8. Bruine regarde ce qu'elle vient de faire renaître.

Une séquence de deux ou trois secondes, avec des variantes et la possibilité de passer.

Les statistiques pourraient rester accessibles dans un menu secondaire.

**Le joueur doit pouvoir constater que son passage a changé quelque chose.**

---

## 7. La progression manque d'incarnation

🟠 **Priorité élevée**

Actuellement, les chapitres sont accessibles depuis une rangée de chiffres romains.

J'ai pu passer directement du premier chapitre au dix-huitième, puis accéder aux derniers niveaux.

C'est pratique pour les tests. Cela affaiblit considérablement la découverte du monde.

### Je créerais une carte du monde vivante

Une grande illustration représentant le territoire traversé par Bruine.

Au commencement, la carte est presque entièrement désertique.

Chaque chapitre terminé restaure une partie du paysage.

| Progression | Transformation |
|---|---|
| Début | Terre craquelée et poussière |
| 10 % | Quelques mousses |
| 25 % | Premières herbes |
| 40 % | Fleurs sauvages |
| 60 % | Arbustes et cours d'eau |
| 80 % | Forêt et insectes |
| 100 % | Écosystème restauré |

Cette carte constituerait à la fois le menu de sélection, la sauvegarde visuelle de la progression et la récompense à long terme.

Je laisserais au joueur une certaine liberté pour contourner temporairement une énigme difficile, avec deux ou trois chemins accessibles dans un même chapitre.

Cela limiterait les abandons.

---

## 8. Les énigmes et la courbe de difficulté

🟠 **Priorité élevée**

J'ai utilisé le solveur pour examiner la longueur des solutions.

| Niveau | Nombre minimal d'actions calculé |
|---|---:|
| 1 | 8 |
| 2 | 12 |
| 3 | 15 |
| 4 | 23 |
| 5 | 12 |
| 29 | 29 |
| 30 | 42 |
| 31 | 21 |
| 33 | 60 |
| 34 | 69 |
| 35 | 24 |
| 44 | 67 |
| 95 | 88 |
| 99 | 63 |
| 100 | 19 |

Une action du solveur peut regrouper plusieurs segments consécutifs de croissance ou de rétraction. Ces chiffres ne mesurent donc pas directement le nombre de pressions ni la difficulté intellectuelle.

Ils révèlent néanmoins des points à examiner.

### Attention à la longueur artificielle

Sur l'ensemble des solutions calculées, j'obtiens :

- **3 990 actions**
- **2 566 déplacements horizontaux**
- **64 % des actions consacrées au déplacement**

Dans le niveau 95, 62 des 88 actions correspondent à des déplacements.

Cela ne signifie pas que ces déplacements sont inutiles. Le positionnement fait partie de la réflexion. Mais il faut vérifier si certaines énigmes demandent beaucoup plus de temps à exécuter qu'à comprendre.

Une bonne énigme devrait procurer ce plaisir particulier :

*« Ah ! J'ai compris ! »*

Puis permettre au joueur de concrétiser assez rapidement sa découverte.

Je réexaminerais notamment les niveaux 30, 33, 34, 44 et 95.

### Je remettrais en question les 100 niveaux

Même si cela représente beaucoup de travail déjà accompli.

Je préférerais distribuer un excellent jeu de 65 niveaux plutôt qu'un jeu de 100 niveaux dont une trentaine donnent une sensation de répétition.

Je conserverais chaque tableau capable de répondre à au moins une de ces questions.

- Introduit-il une idée ?
- Détourne-t-il une règle connue ?
- Combine-t-il des mécanismes de manière inattendue ?
- Provoque-t-il une découverte ?
- Apporte-t-il quelque chose au récit ?
- Offre-t-il une respiration bienvenue ?

Cette sélection demande des tests humains. Le solveur est incapable d'évaluer le plaisir de la découverte.

---

## 9. Le jeu doit mieux respecter le temps du joueur

🔴 **Priorité absolue**

J'ai constaté que la sauvegarde actuelle conserve le niveau et les statistiques, mais pas l'état précis de l'énigme en cours.

Après rechargement, le niveau reprend depuis son état initial.

Sur téléphone, c'est un véritable problème.

Imagine une personne qui joue dans le train, passe dix minutes sur une énigme, reçoit un appel puis revient dans le jeu après que le navigateur a récupéré la mémoire de la page.

Elle risque de perdre toute sa progression dans le tableau.

Il faut sauvegarder automatiquement :

- La position de Bruine.
- Les racines développées.
- Les réserves d'eau.
- Les mécanismes activés.
- Les objets déplacés.
- L'historique des annulations.
- Le niveau et le chapitre.

La reprise doit être immédiate et exacte.

### Il faut également un système d'indices

Le solveur de développement existe déjà. C'est un excellent point de départ pour construire une aide adaptée au joueur.

Je proposerais trois degrés d'assistance.

| Aide | Exemple |
|---|---|
| Indice poétique | « Certaines racines ont déjà accompli leur tâche. » |
| Indice visuel | Une racine particulière frémit légèrement |
| Indice explicite | Le prochain mouvement est suggéré |

Sans publicité, sans monnaie virtuelle, sans pénalité.

Le joueur doit pouvoir décider lui-même du niveau d'aide dont il a besoin.

---

## 10. La musique et les animations

Je ne vais pas inventer un avis sur la qualité du mixage actuel puisque je n'ai pas pu écouter le rendu dans cette session.

En revanche, je pense que l'ambition sonore devrait aller plus loin qu'une succession de musiques associées aux chapitres.

### Une musique qui pousse avec le monde

Je construirais un thème principal très identifiable, progressivement enrichi.

| Environnement | Traitement musical |
|---|---|
| Désert | Souffle discret, cordes pincées isolées |
| Premières racines | Apparition d'un motif mélodique |
| Premières fleurs | Instrument à vent doux |
| Eau retrouvée | Percussions organiques légères |
| Forêt | Harmonies plus riches |
| Jardin final | Thème principal entièrement développé |

Le joueur pourrait retrouver inconsciemment la mélodie du premier niveau dans le dernier.

C'est un moyen puissant de donner une unité émotionnelle au voyage.

### Les animations que j'ajouterais en priorité

- L'eau qui circule réellement dans les racines.
- La récupération visible d'une goutte lors d'une rétraction.
- La réaction de Bruine à sa dernière goutte disponible.
- Une légère interaction entre Bruine et la végétation.
- Des variations d'attitude lorsqu'elle reste immobile.
- La propagation de la sève vers les mécanismes.
- Une transformation locale du décor après résolution.

Chaque animation devrait aussi apporter une information utile au joueur.

---

## 11. Ce qui manque pour une distribution publique

Voici ma liste de contrôle.

| Fonctionnalité | Priorité | État ou action |
|---|---|---|
| Écran d'accueil immersif | 🔴 | À créer |
| Continuer une partie | 🔴 | À compléter |
| Sauvegarde exacte du tableau | 🔴 | À créer |
| Interface mobile plein écran | 🔴 | À revoir |
| Suppression des outils développeur | 🔴 | À faire en production |
| Tutoriel progressif | 🔴 | À revoir |
| Menu pause | 🔴 | À créer |
| Carte du monde | 🟠 | À créer |
| Système d'indices | 🟠 | À créer côté joueur |
| Récompenses de fin de niveau | 🟠 | À revoir |
| Cohérence graphique des mécanismes | 🟠 | À améliorer |
| Nouvelle Bruine | 🟠 | À intégrer |
| Réglages séparés musique et effets | 🟠 | À prévoir |
| Réduction des animations | 🟠 | À vérifier et compléter |
| Mode hors connexion | 🟠 | À valider |
| Traduction anglaise | 🟠 | À prévoir |
| Crédits et licences | 🟠 | À vérifier |
| Icône et identité visuelle | 🟡 | À finaliser |
| Bande-annonce | 🟡 | Après stabilisation |

---

## 12. Ce que je ne ferais surtout pas

- Ajouter de nouveaux pouvoirs à Bruine.
- Ajouter des ennemis.
- Ajouter des combats.
- Ajouter une limite de temps.
- Ajouter des pièces à collecter.
- Ajouter des étoiles de performance obligatoires.
- Ajouter des objectifs quotidiens.
- Ajouter une économie virtuelle.
- Ajouter encore des niveaux.

Racines possède une qualité précieuse, celle de pouvoir devenir un jeu que l'on ouvre pour retrouver un moment de calme.

Je protégerais cette qualité.

---

## 13. Mon plan pour transformer Racines en jeu distribuable

### Version 0.9 — L'expérience de jeu

- Refonte complète de l'interface mobile.
- Sauvegarde automatique.
- Menu pause.
- Suppression des éléments de développement en production.
- Intégration de la nouvelle Bruine.
- Refonte de l'apprentissage des cinq premiers niveaux.

### Version 0.95 — L'émotion

- Carte du monde évolutive.
- Nouvelles transitions.
- Récompenses végétales.
- Représentation organique des mécanismes.
- Retour visuel de l'eau.
- Travail sur la continuité musicale.

### Version 0.99 — Les tests indépendants

Je donnerais le jeu à une dizaine de personnes qui ne connaissent absolument pas le projet, sans leur expliquer les commandes.

J'observerais particulièrement les points suivants.

| Test | Objectif que je fixerais |
|---|---|
| Comprendre le premier mouvement | Moins de 15 secondes |
| Terminer le premier niveau | 90 % sans assistance |
| Comprendre la récupération de l'eau | 80 % au niveau 2 |
| Atteindre le niveau 5 | 80 % des testeurs |
| Reprendre après interruption | Aucun mouvement perdu |
| Comprendre les mécanismes | Sans explication extérieure |
| Avoir envie de continuer | Au moins 7 personnes sur 10 |

Ce sont des objectifs proposés pour Racines, pas des statistiques de référence du marché.

### Version 1.0 — La distribution

Je commencerais par une démo web gratuite contenant les 10 à 15 premiers niveaux.

Elle permettrait de mesurer l'intérêt réel avant d'investir dans les adaptations définitives pour les boutiques mobiles.

Pour la version complète, je privilégierais un achat unique autour de CHF 3.90 à CHF 5.90, sans publicité ni abonnement, sous réserve des résultats des tests.

---

## Ma conclusion de critique

Si je devais écrire aujourd'hui un article sur Racines, je le terminerais ainsi.

> *Racines cache sous ses paysages de terre brûlée une idée de puzzle particulièrement séduisante. Chaque goutte compte, chaque plante est une décision et chaque passage créé peut devenir une ressource dont il faudra se séparer. Bruine traverse un monde qui ne demande qu'à revivre.*
>
> *L'aventure souffre encore d'une interface envahissante, d'un apprentissage parfois abstrait et d'une progression qui peine à rendre perceptibles les conséquences de nos actions. Son univers promet davantage d'émotion que sa présentation actuelle n'en délivre.*
>
> *Pourtant, lorsque l'on comprend enfin comment récupérer la dernière goutte nécessaire à la résolution d'un tableau, quelque chose fonctionne remarquablement bien. Racines tient là une idée qui mérite d'être menée jusqu'au bout.*

**Mon conseil le plus important, Alban, serait de suspendre maintenant le développement de nouvelles mécaniques.**

Le cœur du jeu existe. Les 100 énigmes sont résolubles. L'univers est suffisamment riche.

Je consacrerais les prochaines itérations à faire en sorte que le joueur s'attache à Bruine, comprenne naturellement ses pouvoirs et ait réellement l'impression de rendre la vie au monde qu'il traverse.

C'est cette dimension qui pourrait rendre Racines mémorable.

---

*Périmètre de cette critique — Tests dans Chrome cloud aux dimensions mobiles simulées, parties manuelles sur les premiers tableaux, inspection de niveaux avancés, analyse du code et résolution automatique des 100 niveaux. Je n'ai pas effectué une partie humaine intégrale des 100 tableaux, ni de test sur un téléphone physique, ni d'écoute critique de la bande-son. Aucun changement apporté au dépôt.*
