# Racines — bible du monde

3 décembre 2026

Ce document donne un monde à Racines. Il est écrit pour l'équipe, pas pour le joueur : le jeu reste muet, sans texte pendant les salles. Tout ce qui suit doit pouvoir se montrer par le décor, l'animation et le son. Ce qui ne peut que se dire est à couper.

Trois statuts sont séparés partout :

- **Fait** : ce que le code fait aujourd'hui (vérifié dans `src/`).
- **Lecture** : l'habillage proposé pour une règle qui existe déjà. Ne change rien au moteur.
- **Proposition** : nouvelle mécanique ou nouvel élément. Coûte du code, et doit passer le solveur.

---

## 0. État des lieux

### Écart entre la documentation et le code

`CLAUDE.md` annonce 32 salles en 8 chapitres et situe les pierres d'eau, les sceaux et les greffes aux chapitres VI à VIII. Le code (`src/engine/levels.ts`) et `EVALUATION.md` contiennent **29 salles en 7 chapitres**, avec ces mécaniques aux chapitres **V à VII**. C'est `CLAUDE.md` qui est faux, ou qui décrit un travail jamais fusionné. Non corrigé ici, à trancher.

Autre fait utile : aucune salle n'utilise trois zones. 15 salles en ont une, 14 en ont deux. Le troisième emplacement autorisé par les invariants est libre.

### Implémenté

| Idée | Où | Chapitre |
| --- | --- | --- |
| Pousser, être porté, rétracter sous soi (ascenseur) | `rules.ts` | I |
| Halo de 2 cases, mode global de test | `rules.ts`, `App.tsx` | — |
| Socle maintenu, socle à verrou, portes intérieures | `rules.ts` | I–II |
| Cases disputées entre tracés | `rules.ts` | II |
| Deux veines indépendantes | `levels.ts` | III |
| Blocs poussables, gravité, mémoire du monde | `rules.ts` | IV |
| Pierres d'eau (+1 goutte à la zone où elles reposent) | `getWaterStatus` | V |
| Contrainte exacte : sceaux de sécheresse (zone à 0) | `isPlateActive` | VI |
| Greffes et flétrissement en cascade | `rules.ts` | VII |
| Aperçu de rétraction (`Shift`), cascade comprise | `getRetractionPreview` | — |
| Solveur BFS, alerte d'impasse, journal par salle | `solver.ts`, `PlaytestDrawer.tsx` | — |
| Pierre fendillée quand la zone est vide, poussière à l'échec | `GameCanvas.tsx` | — |
| Sons synthétisés : croissance en gamme, rétraction, craquement sec, déclic, chute de bloc | `audio.ts` | — |

### Non implémenté (tiré de `IDEAS.md`)

| Idée | Remarque critique |
| --- | --- |
| Siphons entre deux veines | Mal définie : « tant qu'elle reste tendue » n'a pas de sens dans un jeu au tour par tour. Surtout, un transfert d'eau entre zones casse la règle « l'eau n'est jamais stockée » : il faudrait un champ dans `GameState` et dans `serializeState`. |
| Plaques sélectives (poids) | Simple, dérivable de l'état. |
| Balances à deux plateaux | Physique couplée de deux blocs : coût élevé, risque de contournements. |
| Anneaux d'ancrage | **Telle qu'écrite, l'idée ne change rien** : une racine ne se rétracte déjà que par la pointe. Elle est reprise sous une autre forme en 4.2. |
| Indices graduels | Repris en 5.1. |
| Éditeur de salles | Inchangé, hors lore. |
| Progression non linéaire | Reprise par la carte des ailes (section 3). |
| Feuille dorée de parcimonie | Peu coûteuse : `minSteps` est déjà calculé par le solveur. Reprise en 5.2. |
| Replay / fantôme | Repris en 5.3. |
| Pierre vivante à trois états | Partiel : seul l'état « vide et fendillé » existe. |
| Fresques et strates visuelles | Absent. Repris par les ailes. |
| Timbre de plus en plus sec, vibration à l'atterrissage | Non trouvé dans `audio.ts` (il y a un `playBlockThud`, pas de variation de timbre selon l'eau restante). |

---

## 1. Le monde en une page

Au-dessus des nuages flotte la **Grainothèque**, une bibliothèque de graines creusée dans la pierre. Elle a été bâtie par les **Grignes**, un petit peuple rond, aux joues extensibles, qui ramassait des graines toute l'année et les rangeait par milliers dans les murs.

Une graine, chez les Grignes, ne pousse pas n'importe comment. Avant de la ranger, une Grigne lui faisait dire ce qu'elle deviendrait, puis grignotait cette promesse dans la pierre, à petits coups de dents, depuis la graine jusqu'à l'endroit où la racine s'arrêterait. Les tracés en pointillés du jeu sont ces marques de dents.

Une promesse qui n'est pas encore tenue ne pèse rien. La Grainothèque est pleine de promesses en attente : c'est pour ça qu'elle flotte.

Un hiver, les Grignes se sont roulées en boule dans la salle la plus profonde pour hiberner, comme chaque année. Mais là-haut, aucune odeur de terre ne monte jamais. Le printemps ne les a pas réveillées. Elles dorment encore.

Pendant que la dernière Grigne s'endormait, une graine a glissé de sa joue. Une graine minuscule, coiffée d'une petite aigrette, sur laquelle personne n'avait encore rien grignoté. Pas de promesse, donc pas de tracé. C'est la créature du jeu.

Elle ne peut pas grandir seule. Elle peut seulement marcher, tomber doucement, et murmurer aux autres graines qu'il est temps de tenir parole.

---

## 2. Les lois de la Grainothèque

Chaque loi est l'habillage d'une règle qui existe déjà. Aucune ne demande de code. Ce sont elles qui rendent le monde cohérent : si un nouvel élément contredit une loi, c'est l'élément qui a tort, ou la loi qu'il faut changer explicitement.

### Loi 1 — Une promesse ne bifurque pas

**Fait** : tracés fixes, sans embranchement.
**Lecture** : on ne promet pas deux choses à la fois. Un tracé est une phrase grignotée d'un seul trait. Les Grignes trouvaient les embranchements malpolis.

Conséquence pour le design : si un jour on ajoute des embranchements, le lore exige une raison (une promesse « ou bien… ou bien… », une graine indécise). Ce n'est pas gratuit.

### Loi 2 — On boit chez qui on est

**Fait** : un segment boit dans la zone de sa case, pas dans celle de sa graine. C'est la règle la plus contre-intuitive du jeu (risque 2 de la proposition).
**Lecture** : c'est la règle d'hospitalité. Une racine n'apporte jamais sa propre eau. Quand elle entre dans une pierre, elle demande à boire à la mousse de cette pierre. Un segment qui traverse deux mousses demande deux fois, poliment, à deux hôtesses différentes.

Pourquoi cette lecture aide : elle donne au joueur une image concrète pour une règle abstraite. Une hôtesse ne sert que ceux qui sont chez elle. Visuellement, la mousse peut se pencher un peu vers le segment qui boit chez elle à l'instant où il pousse.

### Loi 3 — Rien ne se perd ici

**Fait** : l'eau n'est jamais dépensée, seulement immobilisée. Tomber dans le vide ramène au dernier appui.
**Lecture** : la mousse prête, elle ne donne pas. Le vent de la Grainothèque fait pareil avec ce qui tombe : la créature, légère comme une graine, plane sur son aigrette et le vent la repose là où elle se tenait. Même règle, deux expressions.

Note : la chute sans dommage et le retour au dernier appui ne sont plus des conventions de jeu, ce sont des conséquences de ce qu'est la créature. C'est le principal gain de cohérence de ce lore.

### Loi 4 — Une promesse se murmure

**Fait** : halo de 2 cases, en distance de Chebyshev.
**Lecture** : les graines dorment. La créature n'a pas de voix forte, elle murmure. Au-delà de deux cases, une graine n'entend rien. Le mode global de test, c'est la créature qui crie : interdit dans la fiction, ce qui tombe bien, puisqu'il n'existe que pour le playtest.

Rendu : le halo n'a pas besoin d'être un carré dessiné. Les graines à portée peuvent entrouvrir un œil, celles hors de portée continuent de dormir. Ça répond à l'invariant « aucun chiffre » mieux qu'un contour.

### Loi 5 — La pierre se souvient

**Fait** : les blocs restent où ils tombent, les verrous restent déclenchés. L'eau ne garde aucune trace, le monde en garde.
**Lecture** : l'eau est prêtée, la pierre est fidèle. Ce qu'on a fait à une pierre, elle ne l'oublie pas.

### Loi 6 — Une mousse porte cinq gouttes au plus

**Fait** : au plus 5 gouttes par zone.
**Lecture** : une touffe de mousse peut garder cinq perles de rosée, pas une de plus. Les Grignes comptaient sur leurs doigts, et une Grigne a cinq doigts à chaque patte.

### Loi 7 — Deux mousses seulement

**Fait** : deux palettes, `emerald` et `amber`.
**Lecture** :
- la **mousse émeraude** est jeune, dodue, en coussinets. Elle pousse dans les ailes basses ;
- la **mousse ambre** est un vieux lichen plat, doré, qui pousse là où le soleil tape. Elle est plus lente à se pencher, plus sèche au son.

**Tension à signaler** : les invariants autorisent 3 zones par salle mais seulement 2 palettes. Une troisième zone devrait partager une teinte avec une autre, ce qui casse la lecture « une couleur = une hôtesse ». Le lore propose une sortie en 4.6, mais c'est une décision de design.

---

## 3. Les sept ailes

Chaque chapitre devient une aile de la Grainothèque. Les titres de chapitre du code peuvent rester ; les noms d'aile servent au décor, à la carte et aux fresques. Aucune n'a besoin de texte à l'écran.

Une règle de mise en scène traverse toutes les ailes : **l'horizon monte**. À chaque promesse tenue, la Grainothèque perd un rien de légèreté et descend. Au chapitre I, l'arrière-plan ne montre que du ciel et le dessus des nuages. Au chapitre IV, on traverse les nuages. Au chapitre VII, on aperçoit la cime des arbres. Le joueur voit sa progression sans compteur, et la fin est annoncée dès le début sans un mot.

### Aile I — Le Vestibule des semis (Les Racines)

L'entrée, là où les Grignes déposaient les graines de la saison. Plafonds bas, niches rondes à hauteur de Grigne, petites marches trop basses pour la créature (on rappelle par le décor qu'elle ne peut pas monter seule). Mousse émeraude seulement.

Fresque de fond : une Grigne de profil, joues pleines, qui grignote un pointillé.

### Aile II — La Salle des serments (Les Verrous)

Ici les Grignes gravaient les promesses qui ne se reprennent pas. Un socle à verrou est un **serment** : une fois tenu, il claque comme deux dents qui se referment, et ne se défait plus. Un socle maintenu n'est qu'une **parole** : vraie tant qu'on est là.

Les trois glyphes deviennent les trois signatures des trois plus vieilles Grignes, celles qui ont fondé la Grainothèque :
- le **losange** : la Grigne qui comptait ;
- le **croissant** : la Grigne qui dormait le plus ;
- le **triangle** : la Grigne qui grignotait le plus droit.

Un socle et sa porte portent la même signature parce qu'ils ont été gravés par la même Grigne, le même jour. C'est déjà la règle du code ; le lore lui donne une raison.

### Aile III — Les Lavoirs (Les Bassins)

Deux mousses qui ne se parlent pas, une ambre en haut, une émeraude en bas. Les Grignes venaient y rincer les graines. Bacs de pierre à sec, rigoles vides, une vieille brosse en racine oubliée sur un rebord.

C'est l'aile où la loi 2 (« on boit chez qui on est ») doit devenir évidente. Priorité absolue : que la mousse qui sert un segment se penche vers lui.

### Aile IV — La Galerie des pierres d'attente (Les Monolithes)

**Lecture** des blocs : ce sont des **pierres d'attente**. Chacune a promis, il y a très longtemps, d'être « là où on aurait besoin d'elle ». Elles ne savaient pas où. Quand une racine les pousse et qu'elles tombent à un endroit utile, elles s'y posent avec un soupir de poussière et ne bougent plus jamais. La gravité et la permanence des blocs deviennent du caractère.

Détail de rendu : une pierre d'attente a deux petites fentes, comme des yeux fermés. Elle les ouvre une seconde à l'atterrissage, puis se rendort.

### Aile V — Le Cellier aux gourdes (Les Pierres d'eau)

**Lecture** des pierres d'eau : ce sont des **gourdes**, des galets creux que les Grignes remplissaient d'une seule goutte pour voyager. Posée quelque part, une gourde offre sa goutte à la mousse locale, qui la garde en plus des siennes. C'est exactement le +1 du code : la goutte reste dans la gourde, elle est seulement prêtée à la mousse du moment.

Cohérence avec la loi 6 : une mousse qui a déjà cinq gouttes et reçoit une gourde en a six. Le code le permet. Le lore l'explique : la goutte ne quitte pas la gourde, la mousse ne la porte pas. Visuellement, la sixième perle doit rester sur la gourde, pas sur la frange de mousse.

### Aile VI — La Chambre des largesses (Contrainte exacte)

Proposition de renommage : **sceau de largesse** au lieu de « sceau de sécheresse ».

**Lecture** : la mousse elle-même a fait une promesse. « Quand j'aurai tout prêté, j'ouvrirai. » Le sceau ne s'ouvre pas parce que la zone est sèche, mais parce que la mousse a été généreuse jusqu'au bout. Même règle (zone à 0), sens inverse : la sécheresse n'est plus une perte, c'est un don accompli. Ça colle au ton « mignon » mieux qu'un sceau de sécheresse, et ça reste juste mécaniquement, puisque l'eau revient toujours.

Rendu : une mousse vide n'est plus seulement « pâle et fendillée ». Une mousse de largesse vide se gonfle, devient légère, presque aérienne, et c'est à ce moment que le sceau s'ouvre. Il faut garder la pierre fendillée pour les zones ordinaires, sinon le joueur ne distingue plus « vide parce que j'ai trop pris » de « vide et c'est le but ».

Chasser une gourde hors d'une zone pour la rendre à 0 (salle 24) devient : « emporter la gourde pour que la mousse puisse enfin tout donner ».

### Aile VII — Le Grenier au vent (Les Greffes)

Le haut de la Grainothèque, ouvert au vent. Des graines sont arrivées ici toutes seules, portées par l'air, et flottent dans les trous de la pierre. Personne n'a grignoté leur promesse.

**Lecture** des greffes : un bourgeon flottant est une **promesse orpheline**. Il ne peut grandir que si une racine vient le toucher, c'est-à-dire se porter garante pour lui. Si la garante se retire, il ne meurt pas : il se rendort, et rend son eau. Le flétrissement en cascade est une chaîne de garanties qui se défait. C'est l'aile la plus mélancolique, et la plus proche de la créature, qui est elle aussi une graine sans promesse.

### Salle sous les ailes — Le Dortoir (fin, non jouable ou très courte)

La salle la plus basse, où les Grignes hibernent en tas, joues contre joues. Voir section 6.

---

## 4. Propositions de mécaniques

Classées par compatibilité avec les invariants de `CLAUDE.md`. Pour chacune : la loi dont elle découle, la règle exacte, ce qu'elle coûte au moteur.

### Dans les invariants

#### 4.1 L'oreille de pierre

**Lore** : les Grignes grignotaient parfois une graine si profond dans le mur qu'on ne pouvait plus lui parler. Elles creusaient alors une oreille dans la pierre, ailleurs, reliée à la graine par un conduit.
**Règle** : une graine a une case « oreille ». La graine (et sa pointe) ne se commandent que si la créature est à 2 cases de l'oreille, pas de la graine ni de la pointe.
**Pourquoi** : renforce le risque 1 (« la position compte-t-elle ? ») sans toucher au rayon du halo. Ça permet des salles où l'on agit sur une racine qu'on ne voit pas de près, et où la question devient « où dois-je me tenir ? » au lieu de « est-ce que j'atteins ? ».
**Coût** : un champ optionnel `earPos` dans `RootDef`, une condition dans le calcul de portée. Aucun champ dans `GameState`. Solveur inchangé.

#### 4.2 Promesse jumelle

**Lore** : deux graines grignotées par la même Grigne, le même jour, ont promis de grandir ensemble.
**Règle** : deux racines portant la même signature poussent et se rétractent ensemble, d'un segment chacune par action. Si l'une est bloquée (case occupée, mousse vide), aucune ne pousse.
**Pourquoi** : une contrainte croisée de plus, très « Thermometers » : la longueur de l'une fixe celle de l'autre, et elles peuvent boire dans deux mousses différentes. Les cases disputées prennent un nouveau sens.
**Coût** : un champ `twinId` dans `RootDef`, une modification de `growRoot` / `retractRoot`. `rootLengths` reste suffisant pour l'état. Attention à l'aperçu de rétraction, qui devra montrer les deux pointes.

#### 4.3 Sceau de réserve (le contraire de la largesse)

**Lore** : certaines mousses, surtout l'ambre, n'ouvrent qu'à ceux qui ne leur ont rien emprunté.
**Règle** : socle actif quand la zone liée a **toutes** ses gouttes (rien n'est immobilisé dedans).
**Pourquoi** : dans une salle qui contient aussi un sceau de largesse, on doit vider une zone et laisser l'autre intacte au même moment. Ça demande de faire passer une racine par la bonne mousse, pas seulement de compter.
**Coût** : un nouveau `PlateType`, une ligne dans `isPlateActive`. Dérivé de l'état, comme le sceau existant.

#### 4.4 Le témoin

**Lore** : une parole ne compte que si quelqu'un la regarde se faire.
**Règle** : socle maintenu qui n'est actif que si un segment l'occupe **et** que la créature se tient sur une case-témoin désignée (une petite estrade gravée de la même signature).
**Pourquoi** : oblige la créature à être à un endroit précis au moment où la porte doit être ouverte, donc à planifier son trajet avant de pousser. C'est aussi une version propre des « plaques sélectives » d'`IDEAS.md` : la créature et la racine ne jouent pas le même rôle.
**Coût** : un champ `witnessPos` sur `PlateDef`. Dérivé de l'état.

#### 4.5 La pierre d'attente qui sait où aller

**Lore** : quelques pierres d'attente se souviennent de l'endroit promis. Leur signature est gravée sur une case du sol.
**Règle** : un bloc signé ne déclenche rien ailleurs, mais posé sur sa case signée, il agit comme un verrou permanent (déclenche une porte).
**Pourquoi** : donne un objectif aux salles de blocs autre que « faire un sol ». Ça rend le chapitre IV moins homogène.
**Coût** : faible. Le verrou existe, il suffit d'accepter un bloc comme déclencheur sur une case donnée. Attention : `latchedPlates` gère déjà la permanence.

#### 4.6 La troisième mousse

Pour utiliser le troisième emplacement de zone sans troisième palette : une **mousse dormante**, rendue en gris-vert éteint, qui ne se réveille (prend sa teinte et ses gouttes) que quand une gourde est posée chez elle.
**Règle** : zone à 0 goutte de base ; la gourde lui donne sa goutte, comme ailleurs.
**Écart à signaler** : c'est techniquement possible avec le code actuel (`maxDrops: 0` plus une gourde), mais une zone à 0 goutte n'est pas prévue par la proposition (« 1 à 5 gouttes »). Et il faut une troisième teinte, même neutre. À trancher.

### Hors invariants (décisions de design, pas des détails)

#### 4.7 La joue pleine

**Lore** : la créature est tombée d'une joue de Grigne. Elle a, en petit, la même poche.
**Règle** : la créature peut avaler une gourde à côté d'elle et la recracher plus loin. Tant qu'elle la porte, la goutte n'est prêtée à aucune mousse.
**Écart** : nouveau verbe, nouveau champ dans `GameState` (et dans `serializeState`). Ça casse aussi l'idée que seule la racine agit sur le monde (« la racine est une main »). Risque : les pierres d'eau deviennent triviales à déplacer, et le chapitre V perd son intérêt. À n'envisager que si les gourdes restent rares et que la poche ne marche pas en hauteur (pas de dépôt au-dessus de soi).

#### 4.8 Le courant d'air

**Lore** : le vent qui rend ce qui tombe (loi 3) ne souffle pas partout pareil.
**Règle** : dans certaines colonnes, une chute dérive d'une case latérale par case descendue.
**Écart** : modifie la gravité, qui est aujourd'hui verticale et sans exception. Ça complique la lecture des chutes et l'aperçu de rétraction. Intérêt réel : la chute devient un déplacement choisi. Risque : les contournements qu'on a évités en supprimant le saut reviennent par la fenêtre.

#### 4.9 Le partage (reprise des siphons)

**Lore** : deux mousses voisines qui se touchent par une racine finissent par partager.
**Règle** : quand une racine est tendue entre deux zones et que le joueur la rétracte, la goutte rendue va à la zone la plus pauvre au lieu de celle du segment.
**Écart** : rompt la loi 2 et la règle « l'eau n'est jamais stockée », puisque les réserves de zone deviendraient un état. C'est la proposition la plus chère et la plus risquée pour la lisibilité. Je la déconseille, sauf comme salle unique et isolée.

---

## 5. Systèmes de confort, habillés

### 5.1 Les rêves des Grignes (indices graduels)

Les Grignes dorment, mais elles rêvent, et en rêvant elles murmurent. Dans chaque salle, une petite Grigne endormie dans une niche.

- **Palier 1** : elle se retourne dans son sommeil, face à la case d'où la clé de la salle est atteignable.
- **Palier 2** : une bulle de rêve s'élève avec la signature de la prochaine graine ou du prochain socle utile.
- **Palier 3** : elle marmonne la mélodie de croissance de la prochaine racine, avec le bon nombre de notes. Les notes montantes existent déjà dans `audio.ts`. Le joueur entend la longueur.

Tout est muet au sens du texte. Les paliers s'obtiennent en tapotant la Grigne, avec un délai entre chaque.

### 5.2 La fleur de justesse (parcimonie)

Les Grignes étaient économes : elles détestaient gaspiller un geste. Une salle résolue en `minSteps` actions fait fleurir la graine de sortie d'une petite fleur ambre, visible ensuite sur la carte.

Attention : `minSteps` compte des actions du solveur (déplacements compris), pas des appuis maintenus. Il faut définir ce que compte le joueur avant d'afficher quoi que ce soit, sinon la fleur sera injuste.

### 5.3 Le souvenir de la pierre (replay)

Loi 5 : la pierre se souvient. Après une salle, on peut demander à la pierre de rejouer ce qu'elle a vu. Le replay se dessine en ombres sur la pierre, comme des marques laissées par le passage. Ça peut aussi rejouer la solution optimale, dans une ombre d'une autre teinte.

### 5.4 La carte de la Grainothèque

Une coupe de la bibliothèque, ailes empilées, horizon visible derrière. Chaque salle traversée laisse un pointillé, exactement comme un tracé de racine. À la fin, le trajet complet de la créature forme sa propre promesse, grignotée par ses pas (section 6).

La progression non linéaire d'`IDEAS.md` trouve sa place ici : deux salles d'avance ouvertes à la fois par aile, puisque les ailes sont des espaces côte à côte.

---

## 6. La fin

Le dernier pointillé de la carte se referme. Le trajet de la créature à travers les 29 salles est sa promesse, celle que personne n'avait grignotée : elle l'a écrite en marchant.

La Grainothèque, alourdie de toutes les promesses tenues, se pose dans une prairie. L'odeur de terre descend jusqu'au Dortoir. Une Grigne bouge une oreille.

La dernière image peut s'arrêter là. Il n'est pas nécessaire de montrer le réveil complet, ni de dire ce que devient la créature.

Deux points à trancher :

- **Le dessin du trajet.** Pour qu'il ait du sens, la carte doit être conçue pour que le tracé final ressemble à quelque chose (une quatrième signature, la silhouette d'une Grigne). Ça contraint la disposition des salles sur la carte, pas leur contenu. Si c'est trop rigide, on garde le trajet comme simple pointillé et on renonce au motif.
- **Ton.** La fin choisie est douce, pas triste. Une version plus mélancolique existe : les Grignes se réveillent, ne reconnaissent pas la créature, et partent semer les graines sans elle, qui reste dans la bibliothèque vide. C'est plus fort, mais ça entre en conflit avec la direction « mignon ».

---

## 7. Fiche de la créature

- **Forme** : une graine ronde, un peu plus haute que large, deux petits pieds. Pas de bras. Une aigrette sur le dessus, comme une graine de pissenlit, qui s'ouvre quand elle tombe.
- **Pourquoi pas de saut** : ses pieds sont trop courts, et elle n'a jamais été faite pour grandir. Elle ne peut que se faire porter.
- **Murmure** : quand elle commande une graine, elle se penche vers elle. Pendant la croissance, son aigrette vibre au rythme des notes.
- **Ce qu'elle ne fait jamais** : parler, avoir un visage expressif au-delà de deux yeux. Le ton mignon vient des proportions et du mouvement, pas des mimiques.

## 8. Son

Le code synthétise déjà tout (`audio.ts`). Le lore oriente les timbres :

| Événement | Fait | Proposition |
| --- | --- | --- |
| Croissance | Gamme montante par segment | Garder. Ajouter un petit souffle quand la créature murmure le premier segment. |
| Verrou | Claquement (`playLatchSnap`) | Le rendre plus « dents » : deux clics secs rapprochés. |
| Mousse vide | Craquement sec | Ordinaire : garder. Sceau de largesse : remplacer par un soupir léger, montant. |
| Bloc qui tombe | `playBlockThud` | Ajouter un petit souffle de poussière après le choc : la pierre d'attente soupire. |
| Chute dans le vide | Non trouvé | Un sifflement d'aigrette, descendant, qui remonte quand le vent la rend. |
| Victoire | `playWin` | Lier au pointillé qui s'ajoute sur la carte. |

---

## 9. Risques et angles morts

- **Le lore ne sauve pas une règle illisible.** La loi 2 (« on boit chez qui on est ») reste le risque 2 de la proposition. L'hospitalité est une image qui peut aider, pas une preuve que ça aidera. À tester comme prévu, sur les salles qui jouent le rôle des salles 5 et 7 du prototype (ici 9 « Les Deux Veines » et 17 « L’Archipel des Racines »).
- **Mignon et mélancolique tirent dans deux sens.** Le pitch (hibernation sans fin, promesses orphelines) est triste si on l'appuie. Tenir le mignon dans le rendu et le mouvement, la mélancolie dans le décor de fond seulement.
- **Muet veut dire coûteux.** Tout ce lore doit passer par l'image et le son. Les fresques, la mousse qui se penche, l'horizon qui monte, les Grignes dans les niches : c'est beaucoup de dessin. Si le budget est limité, l'ordre de priorité est : mousse qui se penche (aide la lecture), horizon qui monte (progression), aigrette à la chute (explique le vide), le reste ensuite.
- **Le renommage « largesse » a un coût de cohérence** dans le code (`PlateType 'dry'`, textes de l'inspecteur dans `GameCanvas.tsx`, `EVALUATION.md`). C'est du nommage, pas de la logique, mais il faut le faire partout ou nulle part.
- **Chaque proposition de la section 4 doit passer le solveur** sur les 29 salles et dans les deux modes, et `serializeState` doit être revu dès qu'un champ de `GameState` change (4.7, 4.8 si on garde la dérive, 4.9).
- **Densité du lore contre nombre de salles.** Sept ailes pour 29 salles, c'est quatre salles par aile. Certaines ailes (Lavoirs, Cellier) risquent d'être définies par le décor plus que par le jeu. Ce n'est pas grave, mais il ne faut pas créer de mécaniques juste pour remplir une aile.
