# Racines — bible du monde

24 décembre 2026. Remplace la version du 3 décembre (la Grainothèque et les Grignes), conservée dans l'historique git.

Ce document est écrit pour l'équipe, pas pour le joueur. Le jeu reste muet : ce qui suit doit se montrer par le décor, l'animation et le son. Ce qui ne peut que se dire est à couper.

Quatre statuts, à ne pas mélanger :

- **Demande** : ce qu'Alban a fixé. Ne change pas sans lui.
- **Fait** : ce que le code fait aujourd'hui.
- **Lecture** : l'habillage d'une règle existante. Aucun code.
- **Proposition** : du nouveau, à valider, avec un coût.

---

## 1. L'histoire

**Demande.** Une petite lutine vit avec son peuple dans un pays desséché. Elle découvre qu'elle peut faire revivre des plantes disparues grâce à des gouttes d'eau cachées. Elle part du désert, traverse les ruines de villes abandonnées, passe des épreuves et monte jusqu'à la grande source. Elle la réveille, l'eau redescend et la végétation revient.

**Proposition de récit complet.**

Le village du Pont porte bien son nom : ses maisons sont bâties contre les piles d'un grand pont de pierre. Dessous, il n'y a que du sable. Personne de vivant n'a vu ce que le pont enjambait.

On y vit de rosée. Le soir, on pose dehors des demi-calebasses ; à l'aube, on lèche ce qui s'est déposé au fond. Les vieux gardent des mots pour des pluies qu'ils n'ont jamais reçues, et ils les donnent aux enfants. Il y a au village un Crachin et une Giboulée. La lutine s'appelle **Bruine**, la plus petite pluie qui ait un nom.

Bruine ramasse les calebasses avant le jour, pieds nus sur la pierre froide. Un matin, au bord des ruines, elle sent de l'eau sous ses pieds, *dans* la pierre : trois gouttes. À côté, une trace en pointillés que tout le village prend pour un décor. C'est l'empreinte d'une plante morte. Elle s'accroupit, la plante se relève et la soulève.

Les trois gouttes viennent de plus haut. Elle remonte leur piste, à travers la ville basse, les citernes, les quartiers effondrés, puis la falaise et ses barrages. Tout là-haut, elle comprend pourquoi le pays est sec : **la source ne s'est jamais tarie, elle est fermée.** Les années de sécheresse, chaque terrasse de la ville a gardé son eau par peur de manquer, et a fermé la vanne de celle d'en dessous. La plus haute a fermé la source. Puis les plantes sont mortes, et avec elles le seul moyen d'actionner les portes.

Elle rouvre. L'eau redescend par où elle est montée.

### Pourquoi cette cause-là

La demande parle de « l'origine du problème » sans la nommer. Il en fallait une, et les règles du jeu la contiennent déjà : dans Racines, on avance en **rendant** l'eau, et certaines portes ne s'ouvrent que lorsqu'un bassin est vide. Un monde mort d'avoir gardé son eau, sauvé par quelqu'un qui passe son temps à la rendre : l'histoire et la main du joueur disent la même chose. Il n'y a pas de méchant, seulement des gens qui ont eu peur.

---

## 2. Le nœud : faire revivre, puis défaire

C'est le problème le plus sérieux de la nouvelle direction, et il vient du jeu, pas du récit.

**Fait.** Dans 25 salles sur 29 (version de la PR 3), la solution la plus courte passe par au moins une rétraction. Dans 24, il y a plus de segments que de gouttes : toutes les plantes ne peuvent pas y tenir debout en même temps. Le joueur passe donc son temps à défaire la végétation qu'il ranime. Raconté naïvement (« elle rend la vie aux plantes »), le jeu contredit l'histoire à chaque salle.

**Lecture.** Avec quelques gouttes, on réveille une plante, on ne la garde pas. Rétractée, elle ne meurt pas : elle se rendort dans sa graine et rend l'eau. Tout ce que Bruine ranime est provisoire tant que la source est fermée. **C'est la raison de la quête** : au village, trois gouttes suffisent pour un miracle, pas pour un jardin.

**Conséquence obligatoire pour la fin.** Quand l'eau redescend, toutes les plantes que le joueur a dû rendormir se relèvent, entières, et restent. C'est la dette que le jeu contracte pendant 29 salles ; une fin qui montrerait seulement une rivière ne la paierait pas.

**À respecter dans le rendu.** Une rétraction doit ressembler à un repli (feuilles qui se ferment, tige qui rentre), jamais à une mort : pas de brun, pas de chute de feuilles. La greffe privée de racine mère (« flétrissement » dans le code) se replie aussi.

---

## 3. Bruine

- **Silhouette** : petite, ronde, pieds nus et larges, une longue tresse. Sur le dos, une demi-calebasse à rosée presque aussi grande qu'elle, portée bombée vers l'extérieur, comme une carapace.
- **Pourquoi la calebasse** : un seul objet explique trois règles. Elle est encombrante, donc Bruine ne saute pas et ne se hisse pas d'une case. Elle est creuse et légère, donc elle freine ses chutes. L'air chaud qui monte des puits s'y engouffre et la ramène au bord (section 4, loi 5).
- **Pourquoi pas un réservoir** : la calebasse est portée à l'envers et ne peut visiblement rien contenir. Si elle ressemblait à une gourde, le joueur chercherait à transporter de l'eau avec, ce que le jeu ne permet pas.
- **Lisible comme lutine sans cliché** : ni bonnet pointu, ni rose, ni baguette. La tresse, les oreilles et les proportions suffisent.
- **Le pouvoir** : elle sent l'eau par les pieds. Quand elle réveille une plante, elle s'accroupit et pose la main sur la pierre ; le bout de sa tresse verdit tant que la plante pousse.
- **Ce qu'elle ne fait jamais** : parler, viser, lancer. Aucun geste de magicienne.

**À éviter absolument : la cape à capuche.** Le personnage actuel (`GameCanvas.tsx`) est une silhouette claire encapuchonnée aux yeux lumineux. Dans un désert, avec des ruines, sans texte et en marche vers un sommet, il évoquerait immédiatement *Journey*. La calebasse et les pieds nus servent aussi à s'en éloigner.

**Le pouvoir est-il unique ?** Proposition : non. Les anciens l'avaient tous, et leur ville fonctionnait grâce à lui (loi 3). Il s'est perdu faute d'eau à sentir. Bruine n'est donc pas une élue ; elle est celle qui marchait pieds nus au bon endroit, avant l'aube. À la fin, un autre enfant s'accroupit à son tour.

**Limite à connaître.** Le pouvoir est complet dès la salle 1. Les chapitres ajoutent des éléments du monde, pas des capacités. La « découverte du pouvoir » tient donc dans la première salle ; ensuite Bruine découvre la ville. Lui faire gagner des pouvoirs demanderait de nouvelles règles.

---

## 4. Les lois du monde

Chacune habille une règle existante. Si un nouvel élément contredit une loi, on change l'un ou l'autre explicitement.

### Loi 1 — On ne réveille que ce qui a vécu
**Fait** : tracés fixes, sans embranchement.
**Lecture** : le pointillé est l'empreinte d'une plante disparue, comme un fossile. Bruine n'invente rien : la plante repasse exactement par où elle avait poussé. Le tracé imposé cesse d'être une convention.

### Loi 2 — La plante boit où elle passe
**Fait** : un segment boit dans la zone de sa case, pas dans celle de sa graine. Règle la plus contre-intuitive du jeu.
**Lecture** : l'eau est dans la pierre, pas dans la graine. Chaque nœud de la tige boit là où il touche.
**Rendu** : à la pousse, la goutte doit quitter la jauge de la zone et entrer dans *ce* segment. L'histoire ne rendra pas cette règle évidente ; seul ce geste visuel le peut.

### Loi 3 — La ville marchait aux plantes
**Fait** : socles, verrous et portes sont actionnés par les racines.
**Lecture** : les anciens faisaient pousser leurs échelles, leurs ponts et leurs clés. Un socle est une pédale prévue pour une tige. Les portes marquées du même signe (losange, croissant, triangle) appartenaient au même fontainier.
**Pour les « épreuves »** : personne ne les a préparées pour Bruine. Ce sont des gestes quotidiens (ouvrir, monter, traverser) devenus difficiles parce qu'il ne reste que quelques gouttes. C'est plus crédible qu'un temple qui teste ses visiteurs, et cela explique pourquoi un village au pied de la ville n'y entre plus.

### Loi 4 — L'eau se prête
**Fait** : l'eau est immobilisée dans les segments, jamais dépensée.
**Lecture** : une plante qui se rendort rend tout ce qu'elle a bu (section 2).

### Loi 5 — L'air chaud remonte
**Fait** : chutes sans dommage ; le vide ramène au dernier appui. Dix salles sur 29 ont du vide.
**Lecture** : le vide, ce sont les puits des aqueducs. L'air brûlant du désert y monte, gonfle la calebasse et repose Bruine là où elle se tenait.

### Loi 6 — Elle sent à deux pas
**Fait** : halo de 2 cases, diagonales comprises.
**Lecture** : au-delà, ses pieds ne sentent plus rien. Une graine à portée frémit, les autres restent inertes. Le mode `global` reste un outil de test, sans équivalent dans le monde.

### Loi 7 — La pierre garde la trace
**Fait** : les blocs restent où ils tombent, les verrous restent enclenchés.
**Lecture** : l'eau circule, la pierre se souvient. Les verrous sont des loquets à contrepoids, faits pour ne servir qu'une fois.

### Loi 8 — Une vanne s'ouvre quand le bassin est vide
**Fait** : « sceau de sécheresse », actif quand la zone est à 0 goutte. Il se referme si l'eau revient.
**Lecture** : un flotteur. Tant qu'il reste de l'eau dans le bassin, le flotteur est haut et tient la vanne fermée. Quand la dernière goutte est passée dans une plante, il descend et la vanne s'ouvre. C'est toute la morale du monde en un mécanisme : l'eau gardée ferme, l'eau donnée ouvre.
**Vocabulaire** : *vanne à flotteur* plutôt que *sceau de sécheresse*. Dans un pays qui meurt de soif, une mécanique qui récompense « la sécheresse » dirait le contraire de l'histoire.

### Loi 9 — Deux eaux
**Fait** : deux palettes, `emerald` et `amber`.
**Lecture** : l'eau verte a traversé des roches à cuivre, l'eau ambrée des roches à fer. Elles ne se mélangent pas.

---

## 5. Le voyage, chapitre par chapitre

L'ordre actuel des chapitres convient tel quel. **Aucune énigme n'a besoin de bouger.**

Le dénivelé est l'écart de hauteur entre l'entrée et la sortie, additionné sur les salles du chapitre (mesuré sur la version de la PR 3).

| Chapitre actuel | Lieu | Ce que Bruine y comprend | Dénivelé |
| --- | --- | --- | --- |
| I. Les Racines (1–4) | **Le bord du sable** : dernières maisons, premières dalles ensablées | Elle peut réveiller une plante, et doit la rendormir | +5 |
| II. Les Verrous (5–8) | **La ville basse** : portes de rue, seuils, cours fermées | La ville obéit aux plantes | −1 |
| III. Les Bassins (9–12) | **Les citernes** : grands bassins vides, marques d'anciens niveaux sur les murs | Il y a deux eaux ; on les a séparées exprès | +3 |
| IV. Les Monolithes (13–17) | **Le quartier effondré** : façades couchées, pierres de taille tombées | Même les débris servent d'appui | +10 |
| V. Les Pierres d'eau (18–21) | **La falaise** : rampes et monte-charges des porteurs d'eau | On montait l'eau à dos de lutin quand elle a cessé de descendre | +15 |
| VI. Contrainte exacte (22–25) | **Les barrages** : vannes à flotteur, bassins retenus terrasse après terrasse | L'eau a été gardée, pas perdue | +1 |
| VII. Les Greffes (26–29) | **Les jardins de la source** : terrasses tombées, bourgeons suspendus en l'air | Il faut lâcher la dernière réserve | +7 |

La falaise tombe sur le chapitre qui monte le plus : c'est un hasard heureux, à exploiter. En revanche, huit salles descendent (3, 6, 8, 11, 12, 15, 23, 24). La montée doit donc se lire dans l'arrière-plan, pas être promise salle par salle.

**Fil visuel** : le pont du village reste visible au loin, derrière chaque chapitre, de plus en plus petit et de plus en plus bas. Le joueur voit d'où il vient et combien il a monté, sans carte ni compteur.

### Ce que deviennent les objets

- **Blocs (IV)** : pierres de taille tombées des maisons.
- **Pierres d'eau (V)** : roches poreuses gorgées d'une goutte, que les porteurs hissaient quand les canaux se sont tus. Elles prêtent leur goutte à la veine où elles reposent (+1 du code).
- **Greffes (VII)** : les tillandsias, ou « filles de l'air », vivent réellement sans terre, accrochées à presque rien. Quand les terrasses sont tombées, les bourgeons sont restés suspendus. Une plante vivante qui les touche les réveille ; si elle se retire, ils se replient.

---

## 6. Les trois moments à mettre en scène

Tout le reste peut attendre. Sans ces trois-là, l'histoire n'existe que dans ce document.

### L'ouverture (avant la salle 1 et salle 1)
Le village sous le pont, les calebasses posées dehors, l'aube. Bruine passe, en ramasse une, la met sur son dos, continue vers les ruines. La salle 1 apparaît **entièrement sèche et grise**. À son premier pas, la veine s'allume sous ses pieds et les trois gouttes apparaissent. C'est la découverte du pouvoir, et cela règle un défaut : aujourd'hui, la première salle s'affiche déjà bleu-vert, donc humide, à l'opposé du désert annoncé.

### La bascule (entrée du chapitre VI)
Premier barrage. Derrière la pierre, un bassin où l'eau a été retenue pendant que tout mourait en dessous. Une image fixe suffit. C'est là que le joueur doit comprendre que le pays n'a pas manqué d'eau.

### La fin (après la salle 29)
La dernière porte est tenue par une plante restée debout (**fait** : c'est un socle maintenu). Bruine passe et la source s'ouvre. L'eau redescend à travers les sept lieux dans l'ordre inverse. Dans chaque salle traversée, les plantes que le joueur avait rendormies se relèvent et restent. En bas, l'eau arrive au village et passe sous le pont. Fin.

Ne pas montrer le désert changé en jungle : une eau verte sous un pont qui n'en avait jamais vu suffit.

**Coût** : le tracé complet de chaque plante est déjà dans `levels.ts`, donc la séquence peut se dessiner sans rien inventer. Elle est purement décorative et ne passe pas par les règles d'eau. Deux salles (7 et 8) ont une case partagée par deux tracés : l'une des deux plantes doit s'y arrêter avant.

---

## 7. Ce que cela change dans le jeu

Rien de ce tableau n'est encore fait. Règles, énigmes et solveur ne sont pas touchés.

| Élément | Aujourd'hui | À faire | Priorité |
| --- | --- | --- | --- |
| Personnage | Silhouette blanche à capuche | Bruine : calebasse, tresse, pieds nus, accroupissement | 1 |
| Racines | Tiges avec graine | Plantes : feuilles qui s'ouvrent à la pousse, se ferment au repli | 1 |
| Salle 1 | Pierre humide d'emblée | Veine qui s'allume au premier pas | 1 |
| Fin | Message « Salle franchie » | Descente de l'eau, plantes relevées, pont | 2 |
| Arrière-plan | Fond sombre uni | Sept lieux, pont au loin | 2 |
| « Sceau de sécheresse » | Textes et infobulles | « Vanne à flotteur » | 2 |
| Page | « ruines suspendues » | Ville abandonnée, montée vers la source | 3 |
| Son de zone vide | Craquement sec partout | Sur une vanne : flotteur qui descend, puis eau qui file | 3 |

**Titres.** Quatre gênent l'histoire : le chapitre « Contrainte exacte » (terme de concepteur ; proposition : *Les Vannes*), les salles 22 « Le Sceau de sécheresse » (*Le Flotteur*), 25 « Le Sanctuaire des Sources » (annonce la source trop tôt ; *Les Deux Vannes*) et 29 « La Canopée des Reliques » (*La Source*). Les autres peuvent rester.

**Sous-titres.** Plusieurs donnent la solution (« Retirer le pont sous le bloc pour le faire chuter »). Mieux vaut les supprimer que les réécrire dans le nouveau monde.

**Code.** `creature`, `plate`, `dry` et les autres identifiants restent : ce sont des noms de moteur, pas du lore.

---

## 8. Mécaniques futures

Elles ne sont pas demandées. Ce tableau reprend les propositions de la version précédente et dit ce qu'elles deviennent dans ce monde. Toutes devraient passer le solveur sur les 29 salles, dans les deux modes.

| Idée | Règle | Dans ce monde | Avis |
| --- | --- | --- | --- |
| Graine déportée | Une graine se commande depuis une autre case que la sienne | Un conduit d'eau affleure ailleurs dans la dalle | À essayer : renforce l'importance de la position, sans toucher à `GameState` |
| Plantes jumelles | Deux racines poussent et se replient ensemble | Deux rejets d'une même souche | Compatible |
| Vanne de trop-plein | Active si la zone a toutes ses gouttes | Le flotteur inverse : ouvre quand le bassin est plein | Prudence : récompense l'eau gardée, donc contredit la loi 8. Défendable comme mécanisme des anciens, avant l'erreur |
| Témoin | Socle actif seulement si Bruine se tient à un endroit précis | Porte à deux pédales, une pour la plante, une pour le fontainier | Compatible |
| Bloc à sa place | Un bloc posé sur sa case agit comme un verrou | Une clé de voûte retrouve son arche | Compatible |
| Troisième veine | Troisième zone dans une salle | Une troisième roche | Bloqué : il n'existe que deux palettes pour trois zones autorisées. À trancher avant toute salle à trois zones |
| Porter une goutte | Bruine ramasse une pierre d'eau | La calebasse retournée | Déconseillé : vide le chapitre V de son intérêt et change le verbe du jeu |
| Courant d'air | Chute déviée latéralement | L'air chaud des puits | Déconseillé : rouvre les contournements évités en supprimant le saut |
| Siphon | Transfert d'eau entre veines | Contredit la loi 9 | Écarté |

Aides et confort, si on les fait un jour : la parcimonie (`minSteps`) se marque par une fleur sur la plante de sortie ; un indice peut venir d'une peinture murale montrant un ancien au travail au bon endroit.

---

## 9. Points faibles et risques

- **Le canevas est très courant.** Une jeune héroïne au pouvoir caché qui quitte son peuple pour guérir une terre mourante : beaucoup d'œuvres reposent là-dessus (*Vaiana* en est l'exemple le plus connu), et le trio désert, ruines, sommet appartient à *Journey*. Ce qui peut distinguer Racines est ce qu'aucune des deux n'a : réveiller puis rendormir, et un monde mort d'avoir gardé son eau. Si on doit couper, ne pas couper cela.
- **Le désert et la lecture des salles se gênent.** Une zone vidée devient brun-gris et fendillée : c'est exactement l'aspect d'une pierre de désert. Et la veine ambrée est orangée, comme le sable. L'ocre doit rester dans l'arrière-plan, loin et clair ; la pierre jouable garde ses teintes actuelles.
- **Une plante pleine n'est pas une plante réussie.** La bonne longueur est souvent partielle. Pas de fleur ni d'effet joyeux en bout de tracé pendant une salle : le joueur croirait devoir tout faire pousser.
- **La cause peut passer inaperçue.** Sans texte, « la source a été fermée par peur » est difficile à montrer. Si des joueurs finissent le jeu en pensant qu'elle était tarie, l'histoire tient encore, mais perd ce qu'elle a de propre. À vérifier en test : « pourquoi le pays était-il sec ? »
- **Une lutine attire un public plus jeune que les énigmes.** Hypothèse, sans donnée. Les salles les plus longues demandent 27 à 29 coups au minimum ; l'apparence ne doit pas promettre un jeu pour petits.
- **Tout cela est du dessin.** Aucun élément de la section 7 n'est gratuit. Commencer par la priorité 1 et la montrer à quelqu'un avant de lancer les sept décors.

## 10. À trancher par Alban

1. **La cause** : source fermée par peur (proposé), ou autre chose ?
2. **Le pouvoir** : oublié de tous (proposé), ou propre à elle seule ?
3. **Le nom** : Bruine est provisoire. Il n'apparaît pas dans le jeu.
