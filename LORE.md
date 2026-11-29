# Racines — Lore, magie et extensions

29 novembre 2026 · proposition, rien n'est tranché

Ce document propose un univers « mignon et un peu féérique » pour Racines. Il suit un principe : **chaque règle du jeu doit avoir une raison dans le monde, et chaque élément du monde doit interdire quelque chose au level design.** Un lore qui ne contraint rien est de la décoration. Un lore qui contredit les règles fait mentir l'écran.

---

## 0. État des lieux (vérifié dans le code le 29/11/2026)

### Écart doc ↔ code à corriger

- `CLAUDE.md` annonce **32 salles en 8 chapitres** et situe les idées implémentées aux « chapitres VI à VIII ». Le code (`src/engine/levels.ts`) contient **29 salles en 7 chapitres**. Pierres d'eau, sceaux de sécheresse et greffes sont les chapitres **V, VI et VII**. `EVALUATION.md` est juste (29 salles). C'est `CLAUDE.md` qui a tort.
- La proposition initiale dit « aucun texte, sauf peut-être les icônes ». Or l'UI affiche un titre **et un sous-titre explicatif** par salle (« Chaque segment boit dans sa zone »). C'est un tutoriel écrit. Ce n'est pas forcément une erreur, mais c'est une dérive par rapport au principe « enseigner sans tutoriel ». Le lore ci-dessous propose une alternative (section 9).

### Ce qui est implémenté

| Élément | Source | Où |
| --- | --- | --- |
| Marche, chute sans dommage, vide → dernier appui, pas de saut | Proposition | `rules.ts` |
| Racines à tracé fixe, pousser / rétracter, être porté | Proposition | `rules.ts` |
| Halo de 2 cases (Chebyshev), ciblage graine **ou** pointe, mode global de test | Proposition | `rules.ts`, `App.tsx` |
| Zones d'eau (2 palettes, ≤ 5 gouttes), eau recalculée, jamais stockée | Proposition | `getWaterStatus` |
| Socle maintenu, socle à verrou, portes intérieures, glyphes losange / croissant / triangle | Proposition | `PlateDef`, `DoorDef` |
| Blocs avec gravité | Proposition | `applyBlockGravity` |
| Aperçu de rétraction (`Shift`), alerte d'impasse (`isSoftLocked`) | Proposition | `App.tsx`, `solver.ts` |
| Pierres d'eau (+1 goutte dans la zone où elles reposent) | `IDEAS.md` | chap. V |
| Contrainte exacte : socle « sec », actif quand sa zone est à 0 | `IDEAS.md` | chap. VI |
| Greffes : bourgeon dormant éveillé par une racine, flétrissement en cascade | `IDEAS.md` | chap. VII |
| Pierre fendillée quand la zone est vide, son de craquement sec | `IDEAS.md` (partiel) | `GameCanvas.tsx`, `audio.ts` |

### Ce qui ne l'est pas

| Idée | Source | Statut |
| --- | --- | --- |
| Siphons entre veines | `IDEAS.md` | Non. Telle qu'écrite, incompatible avec « l'eau n'est jamais stockée » (voir 7.3). |
| Plaques sélectives, balances | `IDEAS.md` | Non |
| Anneaux d'ancrage | `IDEAS.md` | Non |
| Indices graduels | `IDEAS.md` | Non |
| Éditeur de salles | `IDEAS.md` | Non |
| Progression non linéaire | `IDEAS.md` | Non. Toutes les salles sont librement sélectionnables, sans déblocage. |
| Feuille d'or (solution minimale) | `IDEAS.md` | Non. `minSteps` n'existe que dans le panneau de test. |
| Replay / fantôme | `IDEAS.md` | Non |
| Pierre vivante graduelle | `IDEAS.md` | Partiel : binaire (sèche ou non), pas de dégradé |
| Décors narratifs, fresques | `IDEAS.md` | Non |
| Récit, carte, musique | Proposition | Exclus du prototype, rien n'existe |

---

## 1. Le pitch du monde

> Au-dessus d'une mer de brume flotte **l'Aïeule**, un arbre si vieux qu'il s'est endormi debout. Dans ses racines et ses branches, un petit peuple de jardiniers, les **Fontainiers**, avait bâti des jardins suspendus où l'eau circulait de main en main. Un hiver, ils ont voulu la garder. L'eau s'est vexée, les jardins se sont tus, et tout le monde s'est endormi.
>
> Longtemps après, un pépin tombé de l'Aïeule se réveille au fond des ruines. Il ne sait pas sauter, il ne sait pas voler, il sait seulement **fredonner**. Et quand il fredonne, les vieilles graines gravées dans la pierre se souviennent de leur chanson.

Thème central, déjà présent dans la proposition (« l'eau est toujours prêtée ; le monde garde la mémoire ») : **prêter et rendre**. Le jeu entier parle de générosité sans jamais la nommer. On ne gagne pas en accumulant, on avance en rendant au bon moment.

Ton : douceur, petites créatures rondes, ronflements, clochettes, mousse. Une mélancolie légère (des ruines, un peuple endormi) mais **aucune mort, aucun méchant, aucune violence**. Le seul « adversaire » est un malentendu ancien.

---

## 2. Géographie

**L'Aïeule.** Un arbre colossal, sec mais pas mort. Son tronc creux et ses maîtresses branches portent les ruines. Le jeu est une **ascension** : on part des racines (le bas) pour atteindre la couronne (le haut). Cela colle avec la mécanique : on ne monte qu'en étant porté.

**Les Jardins Suspendus.** Terrasses, aqueducs, cloîtres et citernes construits par les Fontainiers dans le bois et la pierre de l'Aïeule. Chaque salle est un fragment de jardin.

**Les Mousses.** Chaque zone d'eau est une **mousse-foyer** : un tapis de mousse où vit une famille de Perles (voir 3). La teinte de pierre de la zone est la couleur de sa mousse.

**La Brume.** Sous les ruines, une mer de nuages doux. Le vide `~` est la Brume. On n'y meurt pas : les **Duvets** (aigrettes de pissenlit vivantes, voir 3) rattrapent tout ce qui tombe et le reposent sur le dernier sol qu'il a touché. C'est la justification diégétique de « le vide ramène au dernier appui ».

---

## 3. Habitants

### Pépin (la créature)

Un pépin de l'Aïeule, tombé il y a longtemps, qui ne germait pas. Il porte une petite capuche d'écorce claire (l'enveloppe de la graine), deux yeux dorés, et une **pousse** sur la tête : son germe, qui luit quand il fredonne. Le sprite actuel (cape claire, antenne végétale turquoise, yeux jaunes) correspond déjà à cette description.

- **Il ne saute pas** : une graine ne s'élève jamais seule.
- **Il tombe sans se faire mal** : il est léger comme une graine. Une petite aigrette le freine, mais elle est trop petite pour voler. Elle ralentit, elle ne porte pas. **Il tombe droit**, sans planer (sinon, on casse les puzzles).
- **Il fredonne** : sa voix porte à deux pas autour de lui. C'est le halo.

Nom : « Pépin » est une proposition (une graine, un petit souci, un mot doux). Alternatives : Brindille, Grain, Noisette.

### Les Perles (les gouttes)

Les gouttes qui perlent sur la mousse sont **des êtres** : de minuscules esprits d'eau ronds qui dorment en boule. Quand une racine pousse dans leur mousse, l'une d'elles saute dedans et la remplit. Quand la racine se rétracte, elle rentre chez elle avec un petit « plic ».

- **Une Perle ne quitte jamais sa mousse par ses propres moyens.** C'est la règle centrale du jeu (« un segment boit dans la zone de sa case ») rendue évidente : un segment posé sur la mousse du Nord ne peut être habité que par une Perle du Nord. Une racine qui traverse deux mousses abrite deux familles, chacune chez elle.
- **Une famille compte au plus cinq Perles** : les Fontainiers comptaient sur les doigts d'une main, et l'eau a gardé l'habitude. Cela justifie le plafond de 5 et l'absence de chiffres : on compte des petites têtes, pas des nombres.
- **Deux lignées** correspondent aux deux palettes du code :
  - les **Verdines** (`emerald`), Perles des sources froides, vert d'eau, timbre de clochette claire ;
  - les **Mielles** (`amber`), Perles de résine et de rosée du soir, ambrées, timbre plus rond, boisé.
- Quand une mousse est vide, toutes ses Perles sont parties dans des racines. La mousse pâlit et se fendille (déjà implémenté). Diégétiquement, ce n'est pas une sécheresse : la maison est vide, ses habitants sont en promenade.

### Les Roupillons (les blocs)

Les blocs de pierre sont des **Roupillons** : des créatures de pierre rondes et lourdes, profondément endormies. Ils ronflent (petites bulles « z »). Une racine qui pousse les fait rouler d'une case ; sans appui, ils tombent ; là où ils tombent, ils restent et continuent de dormir.

Cela explique toutes leurs règles sans exception : inertes, poussables, soumis à la gravité, permanents.

**Révélation proposée (à trancher, section 12)** : les Roupillons sont les Fontainiers eux-mêmes, pétrifiés par le Grand Assoupissement. Voir section 10 pour le dénouement. Risque : que le joueur se sente coupable de les avoir précipités dans des puits. Parade : on les voit dormir paisiblement où qu'ils soient, et la fin montre que les puits comblés sont devenus leurs maisons.

### Les Roupillons-bouillottes (les pierres d'eau)

Un Roupillon qui dort **en serrant une Perle dans ses bras**. Là où il dort, sa Perle rejoint la famille locale (+1 goutte dans la zone). Si on le fait rouler ailleurs, la Perle part avec lui.

C'est la seule façon pour une Perle de changer de mousse : **être portée**. Cela respecte la loi du Foyer (une Perle ne se déplace pas seule) et la prolonge par la loi du Portage (section 4).

Écho narratif : ces Roupillons sont ceux qui, pendant l'Hiver des Jarres, ont refusé de lâcher leur eau. Ils la serrent encore en dormant.

### Les Boutons orphelins (les greffes)

Des bourgeons de l'Aïeule restés suspendus dans le vide, accrochés à un fil de sève invisible. Ils dorment tant qu'une racine ne vient pas les « prendre par la main ». Alors ils s'éveillent et peuvent pousser à leur tour. Si la racine qui les tient se retire, ils se rendorment, et tout ce qu'ils avaient fait pousser se replie en berceuse (le flétrissement en cascade).

### Les Duvets

Aigrettes de pissenlit vivantes qui flottent dans la Brume. Elles rattrapent ce qui tombe et le ramènent au dernier sol touché. Elles n'interviennent **que** dans la Brume : elles ne peuvent pas porter Pépin vers le haut, ce qui contournerait le cœur du jeu.

### Lumignon

Une luciole un peu bavarde (mais sans mots : elle clignote) qui suit Pépin à distance. C'est l'habillage du système d'indices (section 8). Ancienne lanterne des Fontainiers, elle connaît les jardins mais oublie des bouts.

### Les Fontainiers (absents)

Petit peuple de jardiniers hauts comme trois pommes, coiffés de chapeaux en forme d'arrosoir. Ils ont gravé les tracés, sculpté les socles et les portes, et laissé des fresques. On ne les voit jamais vivants avant la fin. On les connaît par ce qu'ils ont construit.

---

## 4. La magie : le Fredon et les Cinq Lois

Les Fontainiers n'avaient pas de sorts. Ils avaient **des chansons**. Chaque tracé gravé dans la pierre est une **partition** : une suite de notes que la racine suit, segment par segment, quand on la lui chante. Ce n'est pas une métaphore à plaquer : le moteur audio joue déjà une note plus aiguë à chaque segment et redescend la gamme à la rétraction. **Le tracé est littéralement une mélodie gravée.**

Ce cadre explique pourquoi les tracés sont fixes et sans embranchement : une partition se joue dans l'ordre, du début à la fin, et une mélodie n'a qu'une ligne. Seule l'Aïeule savait chanter en harmonie, c'est-à-dire faire des embranchements (réservé à la fin, section 10).

Les Fontainiers ont résumé leur art en cinq lois, une par doigt de la main. Elles sont gravées sur la première fresque du jeu.

| # | Loi | Formule des Fontainiers | Règle du jeu qu'elle fonde | Ce qu'elle interdit au level design |
| --- | --- | --- | --- | --- |
| 1 | **Le Prêt** | « L'eau se prête, elle ne se donne pas. » | Toute goutte revient à la rétraction ; aucune eau perdue | Toute mécanique qui consomme ou détruit de l'eau |
| 2 | **Le Foyer** | « Chaque Perle dort dans sa mousse. » | Un segment boit dans la zone de sa case | Tout écoulement automatique d'eau entre zones |
| 3 | **Le Fredon** | « La graine n'entend qu'une voix proche, et ne chante que sa chanson. » | Halo de 2 cases ; tracés fixes | Commande à distance gratuite ; tracés libres |
| 4 | **La Mémoire** | « L'eau oublie, la pierre se souvient. » | Verrous définitifs ; blocs qui restent où ils tombent | Pierre qui revient d'elle-même à son état initial |
| 5 | **Le Portage** | « Nul ne monte seul. » | Pas de saut ; on monte porté ; seule une pierre d'eau déplace une Perle | Saut, vol, échelle, tout ce qui élève sans être porté |

Ces cinq lois sont l'outil de cohérence du projet. **Toute nouvelle mécanique doit pouvoir s'expliquer par l'une d'elles, ou bien en introduire une sixième de façon explicite.** C'est le filtre appliqué en section 7.

### Le fredon de Pépin

- Visuellement : la pousse sur sa tête s'illumine, et un carré de lumière douce marque le halo (déjà affiché). Le carré, et pas le cercle, vient des dalles des Fontainiers : le chant suit les joints de la pierre.
- Ciblage : la graine ou la pointe visée « se tourne » vers Pépin (petit frémissement).
- Échec à sec : la racine fredonne une note cassée, et la pointe tremble (déjà prévu par la proposition).

---

## 5. Le mythe : l'Hiver des Jarres

Récit raconté **sans texte**, par fresques (section 9).

1. **L'âge du ruissellement.** L'Aïeule boit la Brume, et l'eau descend de feuille en feuille. Les Fontainiers la font circuler par leurs chansons. Les Perles vont de mousse en mousse en se tenant la main. Rien n'est à personne.
2. **L'Hiver des Jarres.** Un hiver plus froid, les Fontainiers prennent peur. Ils enferment des Perles dans des jarres « pour plus tard ». C'est la seule faute du mythe, et c'est une faute de peur, pas de méchanceté.
3. **Le grand vexement.** Les Perles, blessées, rentrent chacune dans sa mousse et refusent d'en sortir. L'eau ne circule plus. **C'est l'origine de la loi du Foyer** : avant, l'eau voyageait. La règle centrale du jeu est la cicatrice d'une trahison.
4. **Le Grand Assoupissement.** Sans eau qui circule, l'Aïeule s'endort. Les Fontainiers aussi, et la pierre les prend (les Roupillons, si l'on garde la révélation). Les jarres se brisent avec le temps ; il reste les Roupillons-bouillottes, qui serrent encore leur Perle.
5. **Le Pépin.** Un seul pépin, tombé avant l'hiver, n'a jamais connu la peur. C'est pour cela que les Perles acceptent de le suivre : **il rend toujours.** Chaque rétraction du joueur est un petit acte de réparation de confiance.

Conséquence de design : le joueur pratique la loi du Prêt à chaque rétraction. Le récit n'a pas besoin de la dire. Il suffit qu'à la fin, on comprenne que c'était ça, le sujet.

---

## 6. Dictionnaire règles ↔ monde (mécaniques existantes)

| Code | Nom dans le monde | Comportement diégétique | Indice visuel / sonore proposé |
| --- | --- | --- | --- |
| `root` / graine | Graine chanteuse | Une graine des Fontainiers enchâssée dans la pierre, qui connaît une chanson | Petit bulbe qui respire doucement |
| tracé | Partition | Gravure en pointillés = notes à venir | Les pointillés vibrent légèrement quand Pépin est à portée |
| segment | Racine habitée | Une Perle est dedans | Reflet de la couleur de la mousse (déjà) ; minuscule visage de Perle visible au survol |
| zone | Mousse-foyer | Maison d'une famille de Perles | Perles endormies en boule sur la frange |
| zone vide | Mousse vide | Toute la famille est en promenade | Pâle et fendillée (déjà) ; un petit écriteau « parti » serait trop texte, à éviter |
| goutte rendue | Retour au foyer | La Perle rentre | « Plic » + Perle qui rebondit à sa place |
| `held` | **Paume de pierre** | Une main sculptée qui reste ouverte tant qu'on la tient | Main de pierre qui s'ouvre ; bourdonnement tenu (proposition) |
| `latch` | **Nœud-promesse** | Une promesse faite à la pierre, qui ne l'oublie plus | Le nœud se serre avec un claquement et reste serré (changement de forme) |
| `dry` | **Pavot de midi** | Fleur de pierre qui ne s'ouvre que lorsque sa mousse a tout prêté, quand **toutes** ses Perles sont parties | Pétales de pierre fermés et perlés de rosée ; s'ouvrent quand la mousse est vide |
| porte | Porte-feuille | Battants en forme de feuilles | Glyphe partagé avec sa paume / son nœud / son pavot |
| sortie `>` | Arche de lumière | Passage vers le jardin supérieur | Lueur dorée (déjà) |
| bloc `stone` | Roupillon | Dort, roule, tombe, reste | Ronflement, bulles « z » ; « bonk » à l'atterrissage |
| bloc `water` | Roupillon-bouillotte | Dort en serrant une Perle | Perle visible entre ses bras |
| greffe | Bouton orphelin | Bourgeon suspendu qui s'éveille quand on lui donne la main | Halo pointillé quand il dort, lueur quand il est nourri (déjà) |
| flétrissement en cascade | Berceuse | Le bouton se rendort et replie ce qu'il portait | La gamme descend en cascade |
| vide `~` | Brume | Les Duvets rattrapent | Envol d'aigrettes, retour en douceur |
| halo | Fredon | La voix porte à deux pas | Carré lumineux (déjà) |
| annuler | (non diégétique) | Volontairement hors du monde | Voir section 11 |
| glyphes | Signes des Fontainiers | ◆ la Goutte, ☾ le Sommeil, ▲ le Germe | Purement décoratifs : ils restent des liens arbitraires pour ne pas brider le level design |

Le **Pavot de midi** mérite une remarque : c'est la mécanique la plus contre-intuitive du jeu (une porte qui s'ouvre quand il n'y a **plus** d'eau). Le lore la retourne en vertu : « seuls passent ceux qui ont tout prêté ». C'est la mécanique qui incarne le mieux le thème. Je recommande de la mettre davantage en avant dans la narration.

---

## 7. Mécaniques nouvelles, passées au filtre des Cinq Lois

Pour chaque proposition : le lore, la règle exacte, l'impact moteur, le risque, une priorité. **Aucune n'a été testée.** Les priorités sont un jugement, pas une mesure.

Rappel moteur : toute information qui influence le jeu et qui n'est pas dérivable doit entrer dans `GameState` **et** dans `serializeState`. Les propositions dérivées (sans nouvel état) sont nettement moins risquées.

### 7.1 Oreilles de pierre (relais de fredon) · priorité haute · nouvelle

- **Lore.** Les Fontainiers sculptaient des oreilles géantes dans les murs pour chanter d'une terrasse à l'autre. Deux oreilles qui portent le même glyphe sont reliées par un conduit dans la pierre. *(Loi du Fredon : la voix reste proche, mais elle voyage dans la pierre.)*
- **Règle.** Si Pépin est dans le halo (≤ 2) de l'oreille A, il peut commander toute graine ou pointe située à ≤ 2 de l'oreille B. Pas de chaîne d'oreilles.
- **Moteur.** Dérivé, aucun nouvel état. On étend `isRootInRange` / `getRootCommandPoint`.
- **Intérêt.** Renforce le risque 1 de la proposition (« la position compte-t-elle ? ») au lieu de l'affaiblir : il faut être **à un endroit précis** pour agir **ailleurs**. Crée des salles où l'on agit sur une racine qui nous porte depuis une autre plateforme.
- **Risque.** Brouiller la lecture du halo (« pourquoi cette graine m'obéit-elle ? »). Parade : le conduit est visible dans la pierre et s'illumine quand il porte la voix. À ne pas multiplier : une paire par salle.

### 7.2 Paumes douces et paumes lourdes (plaques sélectives) · priorité haute · `IDEAS.md`

- **Lore.** Certaines paumes de pierre sont chatouilleuses : elles s'ouvrent sous le pas léger de Pépin (**paume douce**). D'autres ne s'ouvrent que sous le poids d'un Roupillon endormi (**paume lourde**).
- **Règle.** Paume douce : active tant que Pépin est dessus. Paume lourde : active tant qu'un bloc est dessus. Variante verrou pour chacune.
- **Moteur.** Dérivé de `creaturePos` et `blocks` ; seules les variantes verrou utilisent `latchedPlates`, déjà sérialisé.
- **Intérêt.** Aujourd'hui, seul un segment active un socle. Faire du **corps de Pépin** un outil ajoute une tension forte : « je dois être ici pour ouvrir, et là-bas pour passer ». Combiné à 7.1, on peut tenir une paume tout en commandant à distance.
- **Risque.** Faible. Attention à la lisibilité : la paume douce doit avoir un dessin clairement différent (coussinet de mousse) de la paume lourde (pierre striée).

### 7.3 Ponts de ronde (siphons reformulés) · priorité moyenne · `IDEAS.md`

- **Critique de la version `IDEAS.md`.** « Transfère automatiquement 1 goutte de la zone la plus remplie vers la plus vide tant qu'elle reste tendue » pose deux problèmes. (a) C'est ambigu dans le temps : une fois ? à chaque action ? (b) Cela impose de **stocker** l'eau transférée, ce qui casse l'invariant « l'eau n'est jamais stockée, toujours recalculée ». Et c'est contraire à la loi du Foyer : l'eau ne coule pas seule.
- **Lore reformulé.** Sur certaines frontières entre deux mousses, les Fontainiers ont gravé un **pont de ronde** : une case où, si une racine passe, les deux familles de Perles se donnent la main et ne forment plus qu'une ronde.
- **Règle.** Tant qu'un segment occupe la case-pont, les deux zones **mettent leurs réserves en commun** : un segment de l'une ou de l'autre puise dans le total partagé. Quand le pont est libéré, si une zone se retrouve en déficit (plus de segments que sa réserve propre), la croissance y est simplement refusée jusqu'à rétraction. **Point à trancher** : faut-il interdire de libérer le pont dans ce cas ? Sans cela, on crée un état « en dette » qui n'existe nulle part ailleurs.
- **Moteur.** Dérivé (dépend des segments actifs), mais `getWaterStatus` doit gérer le cas de dette. C'est le vrai coût.
- **Risque.** Lisibilité : deux palettes qui fusionnent. Visuel proposé : les Perles des deux mousses se tiennent la main le long de la frontière. **À tester avant toute salle.**

### 7.4 Clochettes (anneaux d'ancrage reformulés) · priorité moyenne · `IDEAS.md`

- **Précision sur `IDEAS.md`.** La formule « ne peut plus être rétracté par la graine, uniquement par la pointe » suppose qu'on cible la graine ou la pointe, ce qui est exact dans le code : `isRootInRange` accepte l'une ou l'autre. La mécanique est donc bien définie : elle retire un des deux points de commande.
- **Lore.** Une clochette de bronze scellée dans la pierre. Quand une racine passe dedans, la clochette tinte si fort que la graine n'entend plus rien : seule la pointe écoute encore Pépin.
- **Règle.** Si le segment qui occupe la case de la clochette est actif, la graine n'est plus un point de commande ; seule la pointe l'est. Variante inverse possible (la pointe devient sourde), mais une seule variante par jeu pour rester lisible.
- **Moteur.** Dérivé. Filtre dans `isRootInRange`.
- **Intérêt.** Impose l'ordre de démontage (« je dois aller au bout de ma racine pour la rendre »), ce qui nourrit le thème de la proposition : planifier ce qu'on doit rendre avant de quitter une zone.

### 7.5 Balançoires des Roupillons (balances) · priorité basse · `IDEAS.md`

- **Lore.** Deux plateaux reliés par une branche, où les Fontainiers faisaient faire la sieste aux Roupillons.
- **Règle.** Le plateau qui porte le plus de poids (bloc = lourd, Pépin = léger, à définir) descend d'une case, l'autre monte d'une case.
- **Moteur.** Dérivable des positions, mais les plateaux deviennent des cases solides mobiles qui interagissent avec la gravité, les racines (un plateau qui monte dans un segment ?) et la créature. C'est la proposition la plus coûteuse et la plus susceptible de créer des cas limites.
- **Recommandation.** Ne pas faire avant 7.1 et 7.2. Pas certain que le gain vaille la complexité.

### 7.6 Le Semis (Pépin plante sa pousse) · réservé au chapitre VIII · nouvelle

- **Lore.** En approchant de la couronne, la pousse de Pépin a assez grandi pour qu'il puisse en confier un brin à un **pot de Fontainier** vide. Le brin devient une graine chanteuse temporaire, avec une partition déjà gravée autour du pot.
- **Règle.** Pépin, debout à côté d'un pot, peut y planter son brin (action). Il n'en a **qu'un**. Il peut le reprendre (action) s'il est à portée et que la racine issue du pot est entièrement rétractée.
- **Moteur.** Nouvel état : `plantedPotId: string | null`. **À ajouter à `serializeState`.**
- **Intérêt.** Le joueur choisit **où** existe une graine, sans jamais créer de tracé libre. C'est une montée en puissance qui prépare la fin (Pépin s'enracine pour de bon).
- **Risque.** Une action de plus, un état de plus. Le nombre de pots doit rester petit (2 ou 3) pour ne pas exploser l'espace d'états du solveur.

### 7.7 Écartées ou différées

| Idée | Pourquoi |
| --- | --- |
| Salles sombres où les tracés ne se voient qu'à portée | Contredit le principe « on voit le potentiel avant d'agir » |
| Pépin qui plane avec son aigrette | Contredit la loi du Portage et rouvre les contournements que la suppression du saut voulait fermer |
| Pluie, saisons, eau qui se renouvelle | Contredit la loi du Prêt, et réintroduit une jauge temporelle |
| Ennemis, pièges qui blessent | Hors ton, et ajoute de l'exécution à un jeu de planification |
| Troisième lignée de Perles (3e palette) | Invariant : deux palettes seulement. Lisibilité d'abord |
| Perle qui change de lignée | Aucune règle de jeu ne le demande ; complexité gratuite |

---

## 8. Confort et méta, habillés par le lore

| Idée `IDEAS.md` | Habillage | Remarque |
| --- | --- | --- |
| Indices en 3 paliers | **Lumignon** : (1) se pose près de l'endroit d'où une pointe reste atteignable ; (2) éclaire la prochaine graine ou paume clé ; (3) « rejoue » en clignotant les 2 ou 3 prochains coups optimaux du solveur | Les paliers 2 et 3 dépendent du solveur depuis l'état courant, déjà disponible (`solveFromState`) |
| Feuille d'or (coups minimaux) | Une **feuille dorée** tombe de l'Aïeule à la sortie ; elle rejoint l'**Herbier** | `minSteps` existe. Attention : le solveur compte les actions de son modèle, il faut vérifier que c'est la même unité que les actions du joueur (un appui maintenu = 1 action ?). **Non vérifié.** |
| Herbier | Chaque feuille d'or débloque un **fragment de fresque** (le mythe, section 5) | Le lore devient une récompense de maîtrise, pas un passage obligé |
| Progression non linéaire | La carte est **l'Aïeule elle-même** : chaque chapitre est une branche ; on débloque 2 salles d'avance | Cohérent avec l'ascension |
| Éditeur | **L'Atelier du Fontainier** : on grave des partitions et on installe des mousses ; le solveur « chante » la salle pour vérifier qu'elle est jouable | Débloqué après la fin |
| Replay / fantôme | Lumignon rejoue le parcours en traînée de lumière | Faible priorité |
| Pierre vivante graduelle | La mousse s'épaissit et brille avec le nombre de Perles présentes | Aujourd'hui binaire ; un dégradé à 5 niveaux reste compatible avec « aucun chiffre » |

---

## 9. Les chapitres comme voyage

Chaque chapitre est un étage de l'Aïeule, avec un décor, une fresque, un timbre. Les deux palettes de zones restent `emerald` et `amber` partout ; c'est **le fond et la pierre** qui changent d'un chapitre à l'autre, pas les mousses.

| Chap. | Titre actuel | Lieu proposé | Décor | Fresque de fond (sans texte) | Ce que le chapitre raconte en creux |
| --- | --- | --- | --- | --- | --- |
| I | Les Racines | **Le Semis** | Pots brisés, terreau, racines de l'Aïeule | Les Cinq Lois : cinq doigts, cinq pictogrammes | Pépin s'éveille ; les Perles acceptent de le suivre |
| II | Les Verrous | **Le Cloître des Promesses** | Arcades, nœuds de corde pétrifiés | Fontainiers serrant des nœuds sur des portes | La pierre se souvient |
| III | Les Bassins | **La Croisée des Sources** | Deux aqueducs, un vert, un ambré | Verdines et Mielles dansant en ronde | L'âge du ruissellement |
| IV | Les Monolithes | **La Carrière des Dormeurs** | Roupillons partout, qui ronflent | Fontainiers qui s'endorment en boule (indice pour la révélation) | Le Grand Assoupissement |
| V | Les Pierres d'eau | **Le Cellier des Jarres** | Jarres brisées, étagères | Fontainiers enfermant des Perles | L'Hiver des Jarres (la faute) |
| VI | Contrainte exacte | **Le Jardin des Pavots** | Champ de pavots de pierre fermés | Une mousse vide, un pavot ouvert, un Fontainier qui passe | Réparer : tout prêter |
| VII | Les Greffes | **La Canopée** | Bourgeons suspendus, ciel | L'Aïeule qui chante en harmonie (embranchements) | Ce qui a été perdu |
| VIII | *(proposé)* | **La Couronne** | Cœur creux de l'arbre, lumière | Un pépin qui devient arbre | La réparation |

Remarque d'ordre : le mythe a été calé sur l'ordre actuel des chapitres (V, la faute des jarres, avant VI, tout prêter). Si l'on réordonne les chapitres, il faut réordonner les fresques, sinon le récit se lit à l'envers.

**Titres de chapitre.** Je propose de garder les titres actuels en sous-titre de test et d'afficher au joueur le nom du lieu (« Le Cloître des Promesses »), **sans** sous-titre explicatif de mécanique. C'est une décision (section 12).

### Livrer le récit sans texte

1. **Fresques de fond** : une par chapitre, en pictogrammes, dans la palette réduite.
2. **Comportements** : les Perles qui sautent dans les racines, les Roupillons qui ronflent, les pavots qui s'ouvrent racontent les lois mieux qu'une phrase.
3. **Herbier** : fragments de fresques gagnés par la feuille d'or.
4. **Interludes muets** de 5 à 10 secondes entre chapitres (Pépin regarde une fresque, une Perle le suit).
5. **Musique** : une mélodie de 5 notes (les Cinq Lois) qui revient, et qui est la partition de la dernière racine du jeu.

---

## 10. Le dénouement

**Chapitre VIII, La Couronne** (3 ou 4 salles), introduit le Semis (7.6) et se termine par une salle unique :

1. Pépin arrive dans le cœur creux et sec de l'Aïeule. Au centre, un pot immense, vide.
2. Toutes les mousses du jeu sont visibles en contrebas, isolées.
3. La dernière action du jeu : Pépin se plante lui-même. La racine qui pousse est **la seule racine du jeu qui fait des embranchements** (non jouable : c'est une cinématique). Ses branches rejoignent chaque mousse.
4. Les Perles circulent à nouveau d'une mousse à l'autre : la loi du Foyer est levée, la faute de l'Hiver des Jarres est pardonnée.
5. Si la révélation est retenue : les Roupillons se réveillent **là où le joueur les a laissés**. Ceux qui ont été jetés dans les puits en sortent en s'étirant ; ce sont des Fontainiers. Les puits comblés deviennent leurs maisons. **La loi de la Mémoire paie : le monde a gardé la trace de chaque geste du joueur.**
6. Plan final : l'Aïeule refleurit, une pousse turquoise au sommet (le germe de Pépin).

**Après la fin.** L'Atelier du Fontainier (éditeur). Éventuellement, un « deuxième printemps » où l'on joue un des pépins de Pépin dans des salles où l'eau circule à nouveau, ce qui pourrait justifier en jeu les ponts de ronde (7.3) comme mécanique « post-pardon ».

---

## 11. Points de friction honnêtes

- **Densité du lore contre zéro texte.** Un lore dense et un jeu sans texte tirent dans des sens opposés. Ma recommandation : le lore est **dense pour l'équipe** (ce document sert de bible de cohérence) et **léger pour le joueur** (fresques, comportements, fin). Le joueur n'a pas besoin de connaître « l'Hiver des Jarres » pour ressentir la fin.
- **L'annulation reste hors du monde.** La diégétiser (magie du temps, rembobinage) introduirait un sixième pouvoir sans rapport avec les cinq lois. Elle reste un outil d'interface, comme le redémarrage.
- **« Mignon » peut infantiliser le puzzle.** Les salles des chapitres IV à VII sont exigeantes. Si le ton visuel promet un jeu pour enfants et que la difficulté ne suit pas, la frustration sera forte. Le ton doit dire « doux », pas « facile ». Hypothèse, à vérifier en test.
- **La révélation des Roupillons** peut produire de la culpabilité rétroactive plutôt que de l'émerveillement. Je pense que la parade (ils dorment bien, les puits deviennent leurs maisons) suffit, mais c'est un pari.
- **Le Pavot de midi est le pivot moral du jeu, mais c'est aussi la mécanique la plus contre-intuitive.** Si les tests montrent qu'elle reste confuse, le récit ne la sauvera pas : il faudra retravailler son rendu.

---

## 12. Décisions à trancher

1. **Révélation Roupillons = Fontainiers** : on la garde ? (Ma recommandation : oui, c'est elle qui donne du sens à la loi de la Mémoire.)
2. **Texte joueur** : noms de lieux seulement, ou on garde les sous-titres explicatifs actuels ? (Recommandation : noms de lieux seulement, sous-titres dans le panneau de test.)
3. **Nom de la créature** : Pépin, ou autre ?
4. **Public visé** : enfants, tout public, joueurs de puzzle exigeants ? Ça ne change pas le lore, mais ça change le dosage du « mignon » et la courbe de difficulté.
5. **Mécaniques à prototyper en premier** : ma recommandation est 7.2 (paumes douces) puis 7.1 (oreilles), toutes deux dérivées, peu coûteuses, et qui renforcent le rôle de la position.
6. **Chapitre VIII** : on l'ajoute, avec le Semis, ou la fin arrive directement après le chapitre VII ?
