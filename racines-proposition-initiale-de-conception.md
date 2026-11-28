# Racines — proposition initiale de conception

27 novembre 2026

## Diagnostic préalable

Le brief est solide, mais trois de ses exigences se contredisent. Elles sont tranchées ici plutôt que laissées implicites.

**« Grimper, explorer » contre « plateforme accessible, aucun accès évident ne contourne l'énigme ».** Un saut, même généreux, multiplie les contournements possibles et oblige à vérifier chaque hauteur au pixel près. Le saut et la marche d'une case sont donc supprimés. La créature marche, tombe sans dommage et monte uniquement en se faisant porter par une racine qui pousse. C'est le choix le plus risqué de la proposition, parce que le jeu peut perdre son côté « jeu de plateforme ». Le prototype doit le tester.

**« Contraintes croisées à la Thermometers » contre « sans multiplier les compteurs ».** Des contraintes croisées exigent des quantités. On ne peut pas les supprimer, seulement les rendre diégétiques et petites : au plus 5 gouttes par zone, au plus 3 zones par salle. C'est un compteur déguisé, et c'est assumé.

**« Erreurs sans longues répétitions » contre « la difficulté vient de la planification ».** Un retour arrière illimité invite à résoudre par essais au hasard. Il est conservé, car le coût d'une erreur doit rester faible, et il devient un risque explicite à mesurer (section 8).

Un écart structurel avec Thermometers : dans le puzzle d'origine, les totaux par ligne et par colonne sont exacts. Ici, les réserves sont des maxima. La déduction est donc plus faible par nature. La compensation vient de l'occupation physique des cases, de la portée du personnage et des mécanismes. Une contrainte exacte (« la zone doit être entièrement bue ») reste une piste à tester plus tard, pas une décision.

## 1. Promesse du jeu

**Pitch.** Une petite créature traverse des ruines suspendues en faisant pousser des racines qui la portent, la relient et poussent les pierres. Chaque racine boit l'humidité de la pierre qu'elle traverse. Pour avancer, il faut sans cesse décider ce qu'on garde, ce qu'on rend, et où l'on se trouve au moment de le faire.

**Expérience recherchée.** C'est une hypothèse, pas un fait. Le joueur doit éprouver l'impression de « construire son chemin puis le démonter derrière soi ». Il doit ressentir une satisfaction de planification proche de Stephen's Sausage Roll ou de Baba Is You, mais incarnée dans un espace qu'on parcourt.

**Décision récurrente.** *« De quelle racine ai-je encore besoin, et depuis où pourrai-je la toucher quand je voudrai la rendre ? »* L'eau et la position sont les deux ressources. Ni l'une ni l'autre ne suffit seule à décrire l'état du puzzle.

## 2. Boucle de gameplay (2 à 5 minutes)

La séquence ci-dessous correspond à la situation 2 de la section 4.

1. **Observation (20 à 40 s).** Le joueur entre sur une plateforme de gauche. En face, une corniche avec une porte fermée. Entre les deux, une cuve en contrebas. Il voit trois tracés gravés dans la pierre : un pont depuis sa plateforme, un pilier dans la cuve et un court tracé qui mène à une mâchoire de pierre. Trois gouttes perlent sur la mousse.
2. **Première manipulation, souvent l'erreur (30 s).** Il fait pousser le pont, traverse, et trouve la porte fermée. Il comprend que la mâchoire commande la porte, mais sa graine est au fond de la cuve, hors de portée.
3. **Déplacement (30 s).** Il rétracte le pont depuis la corniche, ce qui lui rend l'eau, puis se laisse tomber dans la cuve. La chute est sans dommage.
4. **Conséquence (30 à 60 s).** Il fait pousser la petite racine jusqu'à la mâchoire. Un claquement sec : la porte s'ouvre et reste ouverte. Il rétracte cette racine, et l'eau revient.
5. **Progression (60 à 90 s).** Il remonte en se faisant porter par le pilier. Il découvre que ce pilier occupe la case de départ du pont, qu'il doit donc le rétracter depuis la plateforme, puis faire repousser le pont et sortir.

Ce qui se répète d'une salle à l'autre, c'est ce cycle : lire les tracés et l'eau, se placer, agir, constater, se replacer.

## 3. Règles du système

### Décisions structurantes

**Représentation : 2D en vue de côté, sur grille.** Une case correspond à la taille de la créature. Les dépendances (qui porte qui, quelle case appartient à quelle zone) doivent se lire d'un coup d'œil, ce que la 3D rend difficile à cause des occlusions, de la caméra et de la profondeur ambiguë. La grille permet aussi de vérifier chaque salle avec un petit solveur automatique. C'est la représentation la moins coûteuse pour une petite équipe. Le coût est une impression plus « puzzle » que « monde », à compenser par l'habillage (section 6).

**Tracés prédéfinis, sans embranchement dans le cœur du jeu.** Chaque graine possède un tracé fixe, gravé dans la pierre, qui peut comporter des coudes. C'est l'équivalent direct du thermomètre : on remplit depuis le bulbe, dans un ordre imposé. Le tracé libre détruirait la lisibilité et la maîtrise du level design. Les embranchements sont repoussés ; si on les ajoute, il faudra une règle de choix, donc une mécanique de plus (hypothèse, pas décision). Limites : peu d'expression personnelle, et le risque d'une impression de « rails ». La compensation vient du fait que le même tracé sert à des usages différents selon la longueur choisie, la position du personnage et les objets déplacés.

**Commande : au contact élargi.** La créature agit sur une graine ou sur l'extrémité d'une racine située dans un halo de 2 cases autour d'elle (distance de Chebyshev, diagonales comprises). Maintenir le bouton fait pousser ou rétracter segment par segment, à environ 0,2 s par segment. L'action continue tant que le bouton reste maintenu, même si l'extrémité sort du halo. Si plusieurs éléments sont à portée, le jeu cible le plus proche dans la direction regardée, et une touche change de cible.

### Actions et règles physiques

| Élément | Règle |
| --- | --- |
| Déplacement | Marcher à gauche ou à droite sur tout support solide (pierre, segment, bloc). Pas de saut, pas de marche d'une case. Une chute est toujours sans dommage. |
| Pousser | Ajoute un segment à l'extrémité, le long du tracé. Refusé si la case est occupée (pierre, autre racine, créature) ou si la zone de cette case n'a plus de goutte. |
| Être porté | Si la créature se tient sur l'extrémité (ou sur la graine) et que le tracé monte, elle est soulevée. |
| Rétracter | Retire le segment d'extrémité et rend 1 goutte à la zone de ce segment. Ce qui reposait dessus tombe (créature ou bloc). |
| Blocs | Une racine qui pousse déplace un bloc d'une case si la case suivante est libre, sinon elle est bloquée. Un bloc sans support tombe et reste là où il est tombé, même après la rétraction de la racine. |
| Socle maintenu | Actif tant qu'un segment l'occupe. |
| Socle à verrou | S'active une fois, pour toujours, avec un claquement audible et un changement de forme visible. |
| Vide | Tomber hors des ruines ramène la créature à son dernier appui. L'état des racines ne change pas. |

### L'humidité : immobilisée ou dépensée

- Chaque salle est découpée en 1 à 3 zones. Chaque zone a une réserve de 1 à 5 gouttes.
- **Un segment boit dans la zone de la case qu'il occupe, pas dans celle de sa graine.** C'est la règle centrale. Une racine qui traverse deux zones puise dans les deux, et l'ordre de ses segments compte : sa base et son extrémité ne boivent pas au même endroit.
- **Eau immobilisée** : l'eau contenue dans les segments existants. Elle est intégralement récupérable par rétraction.
- **Eau définitivement dépensée : aucune dans le cœur du jeu.** Décision délibérée : une perte définitive, combinée au retour en arrière, produit des impasses et transforme vite le jeu en gestion d'une jauge globale. La permanence vit dans le monde (blocs déplacés, verrous) et non dans l'eau. L'eau est toujours prêtée ; le monde garde la mémoire.

### Rétracter la racine sur laquelle on se tient

C'est permis, et les conséquences découlent de la gravité, sans règle spéciale :

- sur une racine verticale, la créature redescend segment par segment, ce qui en fait un ascenseur descendant ;
- sur une racine horizontale, quand son segment disparaît, elle tombe.

L'aperçu de rétraction (section 6) signale à l'avance que la créature est concernée.

### Éviter les impasses

1. L'eau n'est jamais perdue, donc toute configuration de racines est réversible si l'on peut atteindre les commandes.
2. Un retour arrière illimité par action (une action = un appui maintenu), qui restaure aussi la position de la créature, et une remise à zéro de la salle.
3. Le vide ramène au dernier appui.
4. Règle de level design : toute zone accessible par une chute offre soit une sortie, soit une commande utile. Le solveur de développement le vérifie.
5. Si aucune commande n'est atteignable et qu'aucune sortie n'est accessible, l'icône de retour arrière pulse. Le jeu ne résout rien à la place du joueur.

### Afficher les contraintes partagées sans compteurs abstraits

Chaque zone a une teinte de pierre propre et une frange de mousse où perlent ses gouttes. Chaque segment prend la couleur de la zone où il boit : on voit d'où vient l'eau d'une racine. Une zone vide devient pâle et fendillée. Aucun chiffre à l'écran.

### Conserver l'intérêt des contraintes croisées

Trois contraintes se superposent :

- l'eau, par zone : l'équivalent des totaux par ligne et par colonne ;
- l'occupation des cases : deux tracés qui se croisent s'excluent physiquement ;
- la portée : ce qu'on peut toucher dépend de là où l'on est, donc des racines existantes.

Une jauge globale n'a aucune de ces propriétés : peu importe où tombe l'eau, qui gêne qui, ou d'où l'on agit.

### Exemple chiffré : deux racines, deux zones

Zone Nord : 3 gouttes. Zone Sud : 2 gouttes.

- Racine A, 5 segments dans l'ordre : Sud, Sud, Nord, Nord, Nord.
- Racine B, 3 segments dans l'ordre : Nord, Sud, Sud.

| A | B possible | Pourquoi |
| --- | --- | --- |
| 5 (Sud 2, Nord 3) | 0 | Le Nord est vide, B ne peut même pas démarrer |
| 3 (Sud 2, Nord 1) | 1 | B prend 1 Nord, puis bloque sur le Sud vide |
| 2 (Sud 2) | 1 | Même blocage sur le Sud |
| 0 | 3 (Nord 1, Sud 2) | Ensuite, A ne peut plus démarrer : le Sud est vide |

La base de A et l'extrémité de B se disputent le Sud. Ce n'est pas une question de total (8 besoins pour 5 gouttes) mais de position des segments le long du tracé. Si l'objectif exige que B soit complète et que A atteigne 2, c'est impossible, alors qu'un total global de 5 semblerait le permettre.

## 4. Trois situations jouables

Coordonnées : (0,0) en bas à gauche, x vers la droite, y vers le haut. La créature occupe la case posée sur un support. Légende des schémas : `#` pierre, `.` vide, `@` créature, majuscule = graine (dans la pierre), minuscule = tracé encore vide, `P` socle, `D` porte, `~` vide sans fond.

### Situation 1 : « La corniche » (découverte de la règle fondamentale)

```
y6  ###########
y5  #.........D     D : porte, ouverte tant que P est occupé
y4  #...a###B##     corniche x5..9 ; graine B en (8,4)
y3  #...a...b.#     B pousse vers le bas
y2  #...a...P.#     P : socle maintenu en (8,2)
y1  #@..a.....#
y0  ####A######     graine A en (4,0)
```

**État initial.** Une seule zone, 4 gouttes. A mesure 4 segments ((4,1) à (4,4)), B en mesure 2 ((8,3) et (8,2)).

**Objectif.** Sortir par D.

**Solution.**

1. Se placer en (4,1), sur la graine A, et faire pousser A de 4 segments. La créature est portée jusqu'en (4,5). Il reste 0 goutte.
2. Marcher en (5,5), sur la corniche.
3. Rétracter A : son extrémité (4,4) est à distance 1. Il revient 4 gouttes.
4. Aller en (8,5) et faire pousser B de 2 segments. P est occupé, D s'ouvre.
5. Sortir.

**Vérification.** Avec A limitée à 3 segments, la créature reste en (4,4), face à la pierre de la corniche, et ne peut pas monter d'une case. A doit donc mesurer exactement 4, et 4 + 2 dépasse 4 gouttes : il faut rétracter A. Depuis le sol, la graine B est à 3 cases verticales, donc hors du halo. Aucun contournement possible.

**Erreur probable.** Rétracter A en restant debout dessus : la créature redescend au sol, ce qui est lisible et enseigne « descends de ta racine avant de la rendre ». Autre erreur : essayer B avec 0 goutte ; la pierre sèche et les gouttes absentes montrent où est l'eau.

### Situation 2 : « La cuve » (combinaison et vraie déduction)

```
y6  ###########
y5  #.........#
y4  #@........D     D : porte à verrou, déclenchée par P
y3  ###Bxbb####     graine B en (3,3) ; x = case commune aux tracés A et B
y2  ####aP.####     P : socle à verrou en (5,2)
y1  ####ac.####
y0  ####AC#####     graines A (4,0) et C (5,0)
```

**État initial.** Une zone, 3 gouttes. A est un pilier de 3 segments ((4,1) à (4,3)). B est un pont de 3 segments ((4,3) à (6,3)). C mesure 2 segments ((5,1) et (5,2), P compris). La case (4,3) appartient à la fois au tracé de A et à celui de B.

**Objectif.** Sortir par D.

**Solution.**

1. Se laisser tomber de (3,4) : la créature atterrit en (4,1).
2. Faire pousser C de 2 segments. Le verrou claque, D s'ouvre pour toujours. Il reste 1 goutte.
3. Rétracter C. Il revient 3 gouttes. D reste ouverte.
4. Se placer en (4,1) et faire pousser A de 3 segments. La créature est portée en (4,4), puis passe à gauche en (3,4).
5. Rétracter A : son extrémité (4,3) est adjacente. Il revient 3 gouttes.
6. Faire pousser B de 3 segments, traverser et sortir.

**Pourquoi c'est une déduction.** Trois règles se combinent :

- la graine C n'est atteignable que depuis la cuve (depuis les plateformes, elle est à 4 cases verticales) ;
- le verrou permet de rendre l'eau de C sans refermer la porte ;
- A et B se disputent à la fois l'eau et la case (4,3), donc B est physiquement bloquée tant que A est dressée.

**Vérification des contournements.**

- Monter en se faisant porter par C amène en (5,3), un cul-de-sac.
- Faire pousser B depuis le sommet de A est bloqué par la case (4,3).
- Garder C dressée laisse 1 goutte, alors que A en demande 3.

**Erreur probable.** Faire pousser B d'emblée, traverser, et trouver la porte fermée. Ce n'est pas une impasse : depuis la corniche, on rétracte B, on tombe dans la cuve et l'on reprend la solution. L'erreur coûte un détour, pas un recommencement.

### Situation 3 : « Le bloc » (renouvelle la lecture : les racines comme mains, et la hauteur exacte)

```
y8  ...#........
y7  ...QqK......    graine Q en (3,7) ; K : bloc en (5,7)
y6  ....##......    étagère sous q et K
y5  .u..........    ── limite des zones : Haute au-dessus, Basse en dessous ──
y4  .@.........>    sortie en (11,4)
y3  #U#Gggg#####    graines U (1,3) et G (3,3) ; K doit atterrir en (6,3)
y2  ####~~######    pilier en x = 6
y1  ####~~######
y0  ####~~######
```

**État initial.**

- Zone Haute (y ≥ 5) : 2 gouttes. Zone Basse (y ≤ 4) : 2 gouttes.
- U : 2 segments ((1,4) en zone Basse, (1,5) en zone Haute) ; elle porte la créature.
- Q : 2 segments en zone Haute ; elle pousse K au-dessus du vide en x = 6.
- G : un pont de 3 segments en zone Basse.

**Objectif.** Traverser jusqu'en (11,4).

**Solution.**

1. Faire pousser U d'un seul segment. La créature monte en (1,5). La graine Q est à (dx 2, dy 2), donc dans le halo. Zone Basse : 1 goutte.
2. Faire pousser Q de 2 segments. K passe en (6,7), n'a plus de support et tombe jusqu'au pilier, en (6,3). Zone Haute : 0 goutte.
3. Rétracter U. La créature redescend en (1,4). Zone Basse : 2 gouttes.
4. Faire pousser G de 2 segments ((4,3) et (5,3)). Le 3e segment serait de toute façon bloqué par K, qui ne peut pas être poussé dans la pierre en (7,3).
5. Traverser : (4,4) et (5,4) sur G, (6,4) sur K, puis la corniche de droite, et sortir.

**Ce qui change dans la lecture du système.**

- La bonne longueur n'est pas la longueur maximale : le 2e segment de U boit dans la zone Haute, celle dont Q a besoin.
- Une racine peut servir d'outil puis être rendue, parce que le bloc garde la trace de ce qu'elle a fait.
- Le pont complet coûterait 3 gouttes pour une réserve de 2 : le bloc est obligatoire.

**Erreur probable.** Faire pousser U jusqu'au bout, par réflexe de « maintenir jusqu'à l'arrêt ». Q ne prend alors qu'1 segment et K ne bouge pas. Correction : rétracter U d'un seul segment ; la créature redescend en (1,5), toujours à portée de la graine Q, et Q peut finir. Seconde erreur : faire pousser G en premier. La zone Basse est alors vide, U ne peut plus démarrer et Q est inatteignable.

**Vérification.**

- Depuis le sommet de la plateforme de gauche, la graine Q est à dy 3 : hors du halo.
- Debout sur G, elle est aussi hors de portée (dy 3).
- Aucun autre accès n'existe.

## 5. Progression

Sept salles dans le prototype, une vingtaine dans une tranche verticale. Chaque nouveauté approfondit une règle déjà comprise.

1. **Pousser et être porté.** Une racine, aucun conflit.
2. **Rendre l'eau** : la situation 1.
3. **Rétracter sous soi.** Un pont horizontal qu'il faut rendre en étant dessus, ce qui provoque une chute contrôlée. On apprend l'ascenseur descendant.
4. **Le verrou et l'occupation des cases** : la situation 2.
5. **Deux zones** : l'exemple chiffré mis en espace. Premier moment où « où boit ce segment ? » compte.
6. **Les blocs.** Une racine pousse un bloc qui devient un sol. La racine est une main.
7. **Synthèse** : la situation 3.

**Enseigner sans tutoriel.** Chaque salle d'introduction isole une seule règle, avec une solution courte et un échec lisible. Aucun texte, sauf peut-être les icônes de commande. L'aperçu de rétraction (section 6) sert de tutoriel permanent.

**Varier au-delà de « monter puis retirer ».**

- Descendre en rétractant.
- Se servir d'une racine comme mur qui bloque le tracé d'une autre.
- Déclencher un verrou puis rendre l'eau.
- Poser des blocs.
- Choisir une longueur partielle précise.
- Planifier ce qu'on doit rendre avant de quitter une zone dont on ne pourra plus atteindre les racines.

Ce dernier thème vient de la portée et non d'une nouvelle mécanique. C'est la meilleure source de renouvellement sans ajouter de règles.

## 6. Identité visuelle et sonore

**Rendu.** Aplats vectoriels et racines dessinées de façon procédurale le long du tracé : une courbe qui s'allonge coûte moins cher à animer que du pixel art image par image. Palette réduite :

- pierre sèche : ocre pâle ;
- pierre humide : plus sombre, teintée selon la zone (vert-bleu, ambre ; deux teintes au maximum en même temps) ;
- sève : claire et lumineuse.

**Lisibilité par la mise en scène.**

- **Tracés** : gravés en pointillés dans la pierre, sur toute leur longueur. On voit le potentiel avant d'agir (principe 3).
- **Humidité** : des gouttes qui perlent sur la frange de mousse de chaque zone. La zone vide pâlit et se fendille. Une racine qui manque d'eau tremble à son extrémité et lâche de la poussière : l'échec se voit exactement là où il se produit.
- **Aperçu de rétraction** : pendant le maintien du bouton, les segments qui vont disparaître s'estompent. Ce qui repose dessus (créature, bloc) et les socles qui vont se libérer, avec la porte associée, clignotent. La zone qui va récupérer l'eau s'illumine.
- **Connexions** : un socle et sa porte partagent un même motif gravé. Le verrou change de forme une fois déclenché.

**Son.**

- Chaque segment joue une note de plus en plus aiguë : la longueur s'entend, ce qui aide à viser une longueur partielle.
- La rétraction redescend la même gamme.
- Une goutte rendue fait un pincement liquide, une zone vide un craquement sec.
- Le verrou fait un claquement lourd, distinct du socle maintenu, qui produit un bourdonnement tenu tant qu'il est actif. Le joueur entend si la porte dépend encore de sa racine.

## 7. Prototype minimal (10 à 15 minutes)

**Indispensable.** Grille, marche, chute, être porté, halo avec sélection de cible, graines et tracés (lignes droites et coudes), pousser et rétracter au maintien, zones et gouttes, socle maintenu, verrou, bloc avec gravité, retour arrière, remise à zéro, aperçu de rétraction.

**Salles.** Les 7 salles de la section 5, en rendu brut (formes grises), avec seulement les teintes de zones et les gouttes.

**Exclu.** Embranchements, eau définitivement dépensée, contrainte « zone exacte », ennemis, récit, carte, direction artistique finale, musique. Le son se limite aux notes de segments et au verrou.

**Ordre de réalisation.**

1. Moteur de règles sans rendu, avec tests.
2. **Solveur** par parcours exhaustif sur l'état complet (longueurs des racines, position de la créature, blocs, verrous). Les salles sont minuscules, c'est faisable. Il valide chaque solution et détecte contournements et impasses. C'est l'investissement le plus rentable du projet.
3. Déplacement, halo et fait d'être porté.
4. Affichage des zones et des gouttes, aperçu de rétraction.
5. Retour arrière.
6. Les 7 salles.
7. **Réglage de debug « commande globale »** : toutes les graines deviennent commandables depuis n'importe où. Il sert au test du risque 1.
8. Journalisation : temps par salle, nombre de retours arrière, séquences d'actions.

## 8. Évaluation critique

Les seuils ci-dessous sont des points de départ arbitraires, à ajuster après les premiers tests.

### Risque 1 : le déplacement est décoratif

Si la position ne change pas la résolution, Racines n'est qu'un Thermometers déguisé, ce que le brief refuse.

- **Test** : 6 à 8 joueurs par groupe, salles 2, 5 et 7. Un groupe joue avec le halo, l'autre avec la commande globale. On mesure le taux de réussite, le temps, et la capacité à expliquer la solution après coup.
- **Signal d'échec** : aucune différence notable entre les deux groupes, ou une solution jugée plus intéressante en commande globale. Il faudrait alors réduire le halo, créer davantage de situations où la portée compte, ou abandonner la couche plateforme au profit d'un pur puzzle.

### Risque 2 : l'eau par zone est illisible

La règle « un segment boit dans sa case » est la plus originale, et aussi la plus contre-intuitive : on s'attendrait à ce que la racine boive à sa graine.

- **Test** : avant d'agir dans les salles 5 et 7, demander au joueur « jusqu'où peux-tu faire pousser cette racine ? » et « d'où viendra l'eau ? ».
- **Signal d'échec** : moins d'environ 70 % de bonnes prédictions après la salle 5. Il faudrait alors retravailler le rendu (couleur des segments, aperçu de croissance) et, si cela ne suffit pas, revenir à « une racine boit à sa graine ». Cela appauvrit les croisements, mais reste lisible.

### Risque 3 : essais au hasard et répétition

Le retour arrière illimité et la structure « monter puis rendre » peuvent produire des solutions trouvées sans être comprises, ou un sentiment de « toujours la même chose ».

- **Test** : compter les retours arrière par salle, demander au joueur d'expliquer sa solution, et après la salle 7, demander ce qui différait d'une salle à l'autre.
- **Signal d'échec** : dans les salles 4 et 7, plus de la moitié des réussites viennent de joueurs incapables d'expliquer leur solution, ou les joueurs décrivent les salles comme une seule et même astuce. Il faudrait alors densifier les situations de portée et de verrou. Limiter le retour arrière serait une option de dernier recours, en conflit avec le principe 6.

## Première expérience à prototyper

**La situation 2 (« La cuve »), en rendu brut, jouée sous les deux variantes : halo et commande globale.**

C'est la plus petite salle qui mobilise simultanément les trois contraintes : eau partagée, case disputée et portée. Elle dispose en plus d'un chemin d'erreur naturel sans impasse. Si les joueurs ne la trouvent pas plus intéressante avec le halo qu'avec la commande globale, le cœur de Racines — un puzzle qu'on résout avec son corps — ne tient pas. Il faudra alors le repenser avant d'écrire la moindre salle supplémentaire.
